const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs/promises');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { createRequire } = require('node:module');
const { PDFDocument } = require('pdf-lib');
const UPNG = createRequire(require.resolve('pdf-lib'))('@pdf-lib/upng').default;
const { preferredTheme, parseOptions, importIdFor, baseImportId, isFullyPublished } = require('./pattern-books-import');
const { discoverBooks } = require('./scrape-pattern-books');
const { prepareVolumes } = require('./prepare-pattern-book-volumes');
const { main: upload } = require('./upload-pattern-books');

const BLOG = 'https://revistasgratisdemanualidades.blogspot.com';
const SITE = 'https://wordpress.example';
const postHtml = (title, slug, labels = 'punto de cruz') => `<div class="post"><h3 class="post-title"><a href="${BLOG}/${slug}.html">${title}</a></h3><div class="post-labels">${labels}</div></div>`;

test('October and December preferences use Madrid, support overrides and validate CLI arguments', () => {
    assert.equal(preferredTheme('auto', new Date('2026-09-30T22:30:00Z')), 'halloween');
    assert.equal(preferredTheme('auto', new Date('2026-10-31T23:30:00Z')), 'all');
    assert.equal(preferredTheme('auto', new Date('2026-09-14T12:00:00Z')), 'all');
    assert.equal(preferredTheme('auto', new Date('2026-11-30T23:30:00Z')), 'christmas');
    assert.equal(preferredTheme('auto', new Date('2026-12-31T23:30:00Z')), 'all');
    assert.equal(preferredTheme('all', new Date('2026-10-14')), 'all');
    assert.equal(preferredTheme('halloween', new Date('2026-09-14')), 'halloween');
    assert.deepEqual(parseOptions(['--limit', '3', '--theme', 'halloween', '--dry-run']), { limit: 3, theme: 'halloween', dryRun: true });
    assert.equal(parseOptions(['--theme', 'christmas']).theme, 'christmas');
    for (const args of [['--limit', '0'], ['--limit'], ['--theme'], ['--theme', 'unknown'], ['--unknown']]) assert.throws(() => parseOptions(args));
});

test('Christmas first excludes unrelated crafts and falls back to general cross stitch', async () => {
    const calls = [];
    const books = await discoverBooks(2, { theme: 'christmas', requestHtml: async url => {
        const query = new URL(url).searchParams.get('q');
        calls.push(query);
        return query === 'navidad'
            ? postHtml('Navidad bordada', 'christmas', 'punto de cruz') + postHtml('Navidad en foami', 'foam', 'foami navidad')
            : postHtml('Flores', 'flowers');
    } });
    assert.deepEqual(books.map(book => book.title), ['Navidad bordada', 'Flores']);
    assert.deepEqual(calls, ['navidad', 'punto de cruz']);
});

test('Halloween first, pagination, general fallback, published series excluded, no unrelated crafts', async () => {
    const calls = [];
    const oldId = importIdFor(`${BLOG}/old.html`);
    const books = await discoverBooks(3, {
        theme: 'halloween', excludedIds: new Set([baseImportId(`${oldId}-vol-2`)]),
        requestHtml: async url => {
            calls.push(url);
            const query = new URL(url);
            if (query.searchParams.has('page')) return postHtml('Halloween bordado', 'spooky', 'puntodecruz halloween');
            if (query.searchParams.get('q') === 'halloween') return postHtml('Halloween antiguo', 'old') +
                postHtml('Halloween en papel', 'paper', 'cajitas halloween') +
                '<a class="blog-pager-older-link" href="/search?q=halloween&page=2">Older</a>';
            return postHtml('Halloween bordado', 'spooky') + postHtml('Flores', 'flowers') + postHtml('Animales', 'animals');
        },
    });
    assert.deepEqual(books.map(book => book.title), ['Halloween bordado', 'Flores', 'Animales']);
    assert.equal(new URL(calls[0]).searchParams.get('q'), 'halloween');
    assert.equal(calls.length, 3);
});

test('No new books is a successful empty batch; pagination cannot escape the blog or loop', async () => {
    assert.deepEqual(await discoverBooks(10, { theme: 'all', requestHtml: async () => '' }), []);
    assert.equal((await discoverBooks(10, { theme: 'halloween', requestHtml: async () => postHtml('Flores', 'flowers') })).length, 1);
    await assert.rejects(discoverBooks(1, { theme: 'all', requestHtml: async () => '<a class="blog-pager-older-link" href="https://other.example">Next</a>' }), /fuera del blog/);
    await assert.rejects(discoverBooks(1, { theme: 'all', requestHtml: async url => `<a class="blog-pager-older-link" href="${url.replaceAll('&', '&amp;')}">Next</a>` }), /se repite/);
});

async function fixture(out, title, pageCount) {
    const folder = title;
    await fs.mkdir(path.join(out, folder));
    const pdf = await PDFDocument.create();
    pdf.setTitle(title);
    const images = [];
    for (let index = 0; index < pageCount; index++) {
        const bytes = Buffer.from(UPNG.encode([Uint8Array.from([index + 1, 30, 80, 255]).buffer], 1, 1, 0));
        const embedded = await pdf.embedPng(bytes);
        pdf.addPage([1, 1]).drawImage(embedded, { x: 0, y: 0, width: 1, height: 1 });
        const filename = `${index + 1}.png`;
        await fs.writeFile(path.join(out, folder, filename), bytes);
        images.push({ order: index + 1, filename, sourceUrl: `${BLOG}/${title}/${filename}`, sha256: createHash('sha256').update(bytes).digest('hex'), width: 1, height: 1 });
    }
    const pdfFilename = `${title}.pdf`;
    await fs.writeFile(path.join(out, folder, pdfFilename), await pdf.save());
    return { title, folder, sourceUrl: `${BLOG}/${title}.html`, pageCount, pdfFilename, images };
}

function wordpressMock() {
    let nextId = 100;
    let failPublication = true;
    let mutations = 0;
    const posts = [{ id: 1, title: 'Existing', slug: 'existing', status: 'publish', menu_order: 50, featured_media: 2,
        meta: { pdcr_import_id: 'old-book', pdcr_source_url: '', pdcr_image_ids: [2], pdcr_pdf_id: 3 } }];
    const media = [{ id: 2, mime_type: 'image/png', source_url: `${SITE}/old.png` }, { id: 3, mime_type: 'application/pdf', source_url: `${SITE}/old.pdf` }];
    const catalog = () => ({ books: posts.filter(post => post.status === 'publish').sort((a, b) => a.menu_order - b.menu_order).map(post => ({
        id: String(post.id), title: post.title, importId: post.meta.pdcr_import_id, sourceUrl: post.meta.pdcr_source_url,
        coverUrl: media.find(item => item.id === post.featured_media).source_url,
        pdfUrl: media.find(item => item.id === post.meta.pdcr_pdf_id).source_url,
        pageCount: post.meta.pdcr_image_ids.length,
        images: post.meta.pdcr_image_ids.map((id, index) => ({ id, order: index + 1, url: media.find(item => item.id === id).source_url, width: 1, height: 1 })),
    })) });
    const json = data => new Response(JSON.stringify(data), { status: 200, headers: { 'x-wp-totalpages': '1' } });
    const fetchImpl = async (url, options = {}) => {
        const parsed = new URL(url);
        const route = parsed.pathname.replace('/wp-json/', '');
        if (options.method === 'HEAD') return new Response(null, { status: 200 });
        if (route === 'pattern-books/v1/books') return json(catalog());
        if (route === 'wp/v2/users/me') return json({ capabilities: { upload_files: true, edit_posts: true, publish_posts: true } });
        if (route === '') return json({ routes: { '/wp/v2/pattern-books': {}, '/pattern-books/v1/books': {} } });
        if (options.method === 'POST') {
            mutations++;
            if (route === 'wp/v2/pattern-books') {
                const data = JSON.parse(options.body);
                const created = { id: nextId++, ...data };
                posts.push(created);
                return json(created);
            }
            if (route.startsWith('wp/v2/pattern-books/')) {
                const data = JSON.parse(options.body);
                if (data.meta.pdcr_import_id.endsWith('-vol-2') && failPublication) {
                    failPublication = false;
                    throw new Error('Simulated interruption after volume one was published');
                }
                const post = posts.find(post => post.id === Number(route.split('/').pop()));
                Object.assign(post, data);
                return json(post);
            }
            if (route === 'wp/v2/media') {
                const created = { id: nextId++, slug: parsed.searchParams.get('slug'), post: Number(parsed.searchParams.get('post')),
                    title: { raw: parsed.searchParams.get('title') }, mime_type: options.headers['Content-Type'], source_url: `${SITE}/${nextId}.file` };
                media.push(created);
                return json(created);
            }
            if (route.startsWith('wp/v2/media/')) {
                const item = media.find(item => item.id === Number(route.split('/').pop()));
                const data = JSON.parse(options.body);
                Object.assign(item, { ...data, title: { raw: data.title } });
                return json(item);
            }
        }
        if (route === 'wp/v2/pattern-books') return json(posts.filter(post => !parsed.searchParams.has('slug') || post.slug === parsed.searchParams.get('slug')));
        if (route === 'wp/v2/media') return json(media.filter(item => item.slug === parsed.searchParams.get('slug')));
        if (route.startsWith('wp/v2/media/')) return json(media.find(item => item.id === Number(route.split('/').pop())));
        throw new Error(`Unexpected request: ${url}`);
    };
    return { fetchImpl, catalog, posts, media, mutationCount: () => mutations };
}

test('Incremental publication: split PDFs, interrupted batch resumes, covers/order/rewards identities stay stable, reruns do not mutate', async t => {
    const testRoot = path.resolve(__dirname, '../tmp/pattern-book-import-tests');
    await fs.mkdir(testRoot, { recursive: true });
    const out = await fs.mkdtemp(path.join(testRoot, 'run-'));
    t.after(async () => {
        assert.ok(path.resolve(out).startsWith(`${testRoot}${path.sep}`));
        await fs.rm(out, { recursive: true, force: true });
    });
    const books = [await fixture(out, 'Halloween', 26), await fixture(out, 'Flowers', 1)];
    await fs.writeFile(path.join(out, 'catalog.json'), JSON.stringify({ site: SITE, books }));
    const volumes = await prepareVolumes(books, out);
    assert.deepEqual(volumes.map(book => book.pageCount), [25, 1, 1]);
    const pdfBytes = await fs.readFile(path.join(out, volumes[0].pdfPath));
    await prepareVolumes(books, out);
    assert.deepEqual(await fs.readFile(path.join(out, volumes[0].pdfPath)), pdfBytes, 'Retry changed PDF attachment hash');
    const server = wordpressMock();
    const original = server.catalog().books[0];
    const options = { out, base: SITE, username: 'test-user', password: 'test-password', fetchImpl: server.fetchImpl };
    await assert.rejects(upload(options), /Simulated interruption/);
    assert.equal(isFullyPublished(books[0], new Set(server.catalog().books.map(book => book.importId))), false);
    await upload(options);
    const published = server.catalog().books;
    assert.equal(published.length, 4);
    assert.deepEqual(published[0], original);
    assert.deepEqual(published.map(book => book.pageCount), [1, 25, 1, 1]);
    assert.equal(published[1].coverUrl, published[2].coverUrl);
    assert.notEqual(published[1].importId, published[2].importId, 'Volumes must get independent reward access');
    assert.equal(isFullyPublished(books[0], new Set(published.map(book => book.importId))), true);
    assert.equal(new Set(published.flatMap(book => book.images.map(image => image.id))).size, 28, 'Page repeated across volumes');
    const mutationCount = server.mutationCount();
    const mediaCount = server.media.length;
    await upload(options);
    assert.equal(server.mutationCount(), mutationCount);
    assert.equal(server.media.length, mediaCount);
    assert.deepEqual(server.catalog().books, published);
    await fs.writeFile(path.join(out, books[0].folder, books[0].images[0].filename), 'corrupt');
    await assert.rejects(upload(options));
    assert.equal(server.mutationCount(), mutationCount, 'Corrupt files must not be published');
});
