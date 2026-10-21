const fs = require('node:fs/promises');
const path = require('node:path');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { transformSync } = require('@babel/core');
const { PDFDocument, PDFName, decodePDFRawStream } = require('pdf-lib');
const { wordpressBase } = require('./pattern-books-import');
const { mapConcurrent } = require('./upload-pattern-books');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'out');
const base = wordpressBase();
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

async function request(route, body, authenticated = true) {
    const headers = {};
    if (authenticated) {
        const username = process.env.WP_USERNAME;
        const password = process.env.WP_APP_PASSWORD?.replace(/\s/g, '');
        if (!username || !password) throw new Error('Faltan las credenciales de WordPress.');
        headers.Authorization = 'Basic ' + Buffer.from(`${username}:${password}`).toString('base64');
    }
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const response = await fetch(`${base}/wp-json/${route}`, { method: body === undefined ? 'GET' : 'POST', headers,
        body: body === undefined ? undefined : JSON.stringify(body), redirect: 'error', signal: AbortSignal.timeout(120000) });
    const raw = await response.text();
    let data; try { data = JSON.parse(raw); } catch { throw new Error(`WordPress no devolvió JSON (${response.status}).`); }
    if (!response.ok) throw new Error(`WordPress ${response.status}: ${data.code || 'request_failed'}: ${data.message || ''}`);
    return data;
}

function summary(status) {
    return { version: status.version, enabled: status.enabled, nextRun: status.next_run_local, theme: status.theme,
        running: status.running, phase: status.phase, selectedBooks: status.selected_books, selectedTitles: status.selected_titles, weeklyReserved: status.weekly_reserved,
        currentTitle: status.current_title, downloadedPages: status.downloaded_pages, currentPages: status.current_pages,
        nextStep: status.next_step, wpCronDisabled: status.wp_cron_disabled, runtime: status.runtime, error: status.error,
        completed: status.completed.map(book => ({ title: book.title, volumes: book.volumes.length, pages: book.volumes.reduce((sum, volume) => sum + volume.images.length, 0) })) };
}

async function install() {
    const files = ['pattern-books-importer.php', 'includes/importer.php', 'includes/pdf.php', 'vendor/fpdf.php', 'vendor/FPDF-LICENSE.txt', 'readme.txt'];
    const manifest = {};
    for (const file of files) {
        const bytes = await fs.readFile(path.join(ROOT, 'wordpress/pattern-books-importer', file));
        manifest[file] = { content: bytes.toString('base64'), sha256: hash(bytes) };
    }
    const code = `add_action('rest_api_init', function () {
 register_rest_route('pdcr-importer-deployment/v1', '/install', array(
  'methods' => 'POST',
  'permission_callback' => function () { return current_user_can('install_plugins') && current_user_can('activate_plugins'); },
  'callback' => function () {
   $manifest = json_decode(base64_decode('${Buffer.from(JSON.stringify(manifest)).toString('base64')}'), true);
   $root = WP_PLUGIN_DIR . '/pattern-books-importer';
   if (!wp_mkdir_p($root)) return new WP_Error('plugin_directory', 'No se puede crear el directorio del plugin.', array('status' => 500));
   foreach ($manifest as $relative => $entry) {
    if (!preg_match('#^(?:pattern-books-importer\\.php|readme\\.txt|includes/(?:importer|pdf)\\.php|vendor/(?:fpdf\\.php|FPDF-LICENSE\\.txt))$#', $relative)) return new WP_Error('invalid_manifest', 'Archivo no permitido.', array('status' => 400));
    $bytes = base64_decode($entry['content'], true);
    if ($bytes === false || hash('sha256', $bytes) !== $entry['sha256']) return new WP_Error('checksum', 'Archivo alterado.', array('status' => 400));
    $target = $root . '/' . $relative;
    if (!wp_mkdir_p(dirname($target))) return new WP_Error('plugin_directory', 'No se puede crear un subdirectorio.', array('status' => 500));
    if (file_put_contents($target . '.part', $bytes) !== strlen($bytes) || !rename($target . '.part', $target)) return new WP_Error('plugin_write', 'No se puede escribir el plugin.', array('status' => 500));
    if (function_exists('opcache_invalidate')) opcache_invalidate($target, true);
   }
   require_once ABSPATH . 'wp-admin/includes/plugin.php';
   $result = activate_plugin('pattern-books-importer/pattern-books-importer.php');
   if (is_wp_error($result)) return $result;
   return array('installed' => true, 'active' => is_plugin_active('pattern-books-importer/pattern-books-importer.php'), 'files' => count($manifest));
  }
 ));
});`;
    const lintFile = path.join(OUT, 'wordpress-importer-installer.php');
    await fs.writeFile(lintFile, '<?php\n' + code);
    const lint = spawnSync(path.join(ROOT, 'tmp/php-runtime/bin/php.exe'), ['-l', lintFile], { encoding: 'utf8' });
    assert.equal(lint.status, 0, lint.stdout + lint.stderr);
    const catalog = await request('pattern-books/v1/books', undefined, false);
    try { await fs.writeFile(path.join(OUT, 'wordpress-before-server-import.json'), JSON.stringify(catalog, null, 2), { flag: 'wx' }); }
    catch (error) { if (error.code !== 'EEXIST') throw error; }
    const snippet = await request('code-snippets/v1/snippets', { name: 'Instalación temporal del importador de libros',
        desc: 'Instala únicamente los archivos verificados del plugin de importación semanal. Se elimina al terminar.', code, scope: 'global', active: false });
    if (!snippet.id) throw new Error('Code Snippets no devolvió el identificador de instalación.');
    try {
        await request(`code-snippets/v1/snippets/${snippet.id}/activate`, {});
        const result = await request('pdcr-importer-deployment/v1/install', {});
        assert.equal(result.active, true);
        console.log(JSON.stringify({ deployment: result, status: summary(await request('pattern-books-importer/v1/status')) }, null, 2));
    } finally {
        const response = await fetch(`${base}/wp-json/code-snippets/v1/snippets/${snippet.id}`, {
            method: 'DELETE', redirect: 'error', signal: AbortSignal.timeout(45000),
            headers: { Authorization: 'Basic ' + Buffer.from(`${process.env.WP_USERNAME}:${process.env.WP_APP_PASSWORD.replace(/\s/g, '')}`).toString('base64') },
        });
        if (!response.ok) throw new Error('No se ha podido eliminar el instalador temporal de Code Snippets.');
        console.log('Instalador temporal eliminado; el plugin queda instalado de forma independiente.');
    }
}

async function verify() {
    const before = JSON.parse(await fs.readFile(path.join(OUT, 'wordpress-before-server-import.json'), 'utf8'));
    const status = await request('pattern-books-importer/v1/status');
    assert.equal(status.phase, 'complete', status.error || 'Importación todavía en curso');
    assert.equal(status.running, false);
    assert.equal(status.enabled, true);
    assert.equal(status.weekly_reserved, 2);
    assert.equal(status.completed.length, 2);
    assert.ok(status.next_run_local && /T10:00:00/.test(status.next_run_local));
    assert.equal(status.wp_cron_disabled, false, 'WP-Cron está desactivado');
    const after = await request('pattern-books/v1/books', undefined, false);
    const { code } = transformSync(await fs.readFile(path.join(ROOT, 'src/utils/pattern-books-catalog.js'), 'utf8'), {
        configFile: false, babelrc: false, plugins: ['@babel/plugin-transform-modules-commonjs'],
    });
    const module = { exports: {} }; new Function('module', 'exports', code)(module, module.exports);
    const catalog = module.exports.validatePatternBooksCatalog(after);
    for (const book of before.books) {
        const actual = after.books.find(item => item.id === book.id);
        assert.ok(actual, 'Falta un libro anterior');
        for (const key of Object.keys(book)) assert.deepEqual(actual[key], book[key], 'Un libro anterior ha cambiado');
    }
    const volumes = status.completed.flatMap(book => book.volumes);
    assert.equal(catalog.length - before.books.length, volumes.length);
    assert.equal(new Set(catalog.map(book => book.importId)).size, catalog.length, 'Identidad de recompensa duplicada');
    await mapConcurrent(volumes, async volume => {
        const book = catalog.find(book => String(volume.id) === book.id);
        assert.ok(book);
        assert.equal(book.importId, volume.import_id);
        assert.equal(book.pageCount, volume.images.length);
        assert.ok(book.pageCount <= 25);
        const response = await fetch(book.pdfUrl, { redirect: 'error', signal: AbortSignal.timeout(120000) });
        assert.equal(response.status, 200);
        const bytes = Buffer.from(await response.arrayBuffer());
        assert.equal(hash(bytes), volume.pdf_sha256);
        const pdf = await PDFDocument.load(bytes);
        assert.equal(pdf.getPageCount(), book.pageCount);
        for (const [index, image] of volume.images.entries()) {
            const actual = book.images[index];
            assert.equal(actual.id, image.id);
            assert.equal(actual.order, index + 1);
            const page = pdf.getPage(index);
            assert.equal(page.getWidth(), image.width);
            assert.equal(page.getHeight(), image.height);
            const imageResponse = await fetch(actual.url, { redirect: 'error', signal: AbortSignal.timeout(45000) });
            assert.equal(imageResponse.status, 200);
            const imageBytes = Buffer.from(await imageResponse.arrayBuffer());
            assert.equal(hash(imageBytes), image.sha256, 'Una imagen publicada ha cambiado');
            if (imageBytes[0] === 0xff && imageBytes[1] === 0xd8) {
                const commands = Buffer.from(decodePDFRawStream(pdf.context.lookup(page.node.Contents())).decode()).toString('latin1');
                const names = [...commands.matchAll(/\/(I\d+)\s+Do/g)];
                assert.equal(names.length, 1);
                const stream = page.node.Resources().lookup(PDFName.of('XObject')).lookup(PDFName.of(names[0][1]));
                assert.deepEqual(Buffer.from(stream.getContents()), imageBytes, 'El JPEG del PDF difiere de su página original');
            }
        }
        console.log(`Verificado ${book.title}: ${book.pageCount} páginas y PDF`);
    }, 2);
    const anonymous = await fetch(`${base}/wp-json/pattern-books-importer/v1/status`);
    assert.ok([401, 403].includes(anonymous.status), 'La administración del importador es pública');
    let quotaGuarded = false;
    try { await request('pattern-books-importer/v1/run', {}); }
    catch (error) { if (error.message.includes('weekly_limit')) quotaGuarded = true; else throw error; }
    assert.equal(quotaGuarded, true);
    const result = { verifiedAt: new Date().toISOString(), sourceBooks: status.completed.length, newVolumes: volumes.length,
        newPages: volumes.reduce((sum, volume) => sum + volume.images.length, 0), totalBooks: catalog.length,
        totalPages: catalog.reduce((sum, book) => sum + book.pageCount, 0), nextRun: status.next_run_local,
        timezone: status.timezone, theme: status.theme, wpCronEnabled: true, previousBooksUnchanged: true,
        pdfHashesAndPageOrderVerified: true, weeklyLimitVerified: true, adminEndpointsProtected: true,
        newBooks: status.completed.map(book => ({ title: book.title, volumes: book.volumes.map(v => ({ id: v.id, importId: v.import_id, pages: v.images.length })) })) };
    await fs.writeFile(path.join(OUT, 'wordpress-server-import-verification.json'), JSON.stringify(result, null, 2));
    console.log(JSON.stringify(result, null, 2));
}

async function main() {
    await fs.mkdir(OUT, { recursive: true });
    const mode = process.argv[2] || 'status';
    if (mode === 'install') return install();
    if (mode === 'verify') return verify();
    let status;
    if (mode === 'enable') status = await request('pattern-books-importer/v1/settings', { enabled: true });
    else if (mode === 'run') status = await request('pattern-books-importer/v1/run', {});
    else if (mode === 'status') status = await request('pattern-books-importer/v1/status');
    else throw new Error('Operación desconocida.');
    console.log(JSON.stringify(summary(status), null, 2));
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
