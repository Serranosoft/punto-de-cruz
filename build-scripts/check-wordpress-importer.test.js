const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { createRequire } = require('node:module');
const { PDFDocument, PDFName, decodePDFRawStream } = require('pdf-lib');
const UPNG = createRequire(require.resolve('pdf-lib'))('@pdf-lib/upng').default;

test('WordPress importer queue and exact JPEG embedding through real PHP', async () => {
    const work = path.resolve(__dirname, '../tmp/wordpress-importer-tests');
    await fs.mkdir(work, { recursive: true });
    const blog = 'https://revistasgratisdemanualidades.blogspot.com';
    const images = {};
    const pngTags = [];
    for (let index = 0; index < 26; index++) {
        const width = index % 2 ? 3 : 2;
        const height = index % 2 ? 2 : 3;
        const rgba = Uint8Array.from(Array.from({ length: width * height }, () => [index * 5, 30, 80, index % 3 ? 255 : 120]).flat());
        const file = path.join(work, `${index}.png`);
        await fs.writeFile(file, Buffer.from(UPNG.encode([rgba.buffer], width, height, 0)));
        const url = `https://blogger.googleusercontent.com/scan/s0/${index}.png`;
        images[url] = file;
        pngTags.push(`<a href="${url.replace('/s0/', '/s1600/')}"><img src="preview.png"></a>`);
    }
    const jpegFiles = [1, 2].map(index => path.join(__dirname, 'fixtures', `pattern-book-page-${index}.jpg`));
    const jpegTags = jpegFiles.map((file, index) => {
        const url = `https://blogger.googleusercontent.com/scan/s0/${index}.jpg`;
        images[url] = file;
        return `<img src="${url}">`;
    });
    const post = (title, slug) => `<div class="post"><h3 class="post-title"><a href="${blog}/${slug}.html">${title}</a></h3><span class="post-labels">punto de cruz</span></div>`;
    const fixture = { images, halloween_html: '<div class="post"><h3 class="post-title"><a href="/paper.html">Halloween papel</a></h3></div>',
        search_html: post('Punto de Cruz antiguo', 'old') + post('Punto de Cruz colores', 'colors') + post('Punto de Cruz fotos', 'photos'),
        posts: { [`${blog}/colors.html`]: `<div class="post-body"><div class="post-thumbb"><img src="excluded.jpg"></div>${pngTags.join('')}<img src=""><script>var html='<img src="phantom.jpg">';</script><div class="post-footer"><li class="related-post-item"><img src="phantom.jpg"></li></div></div>`,
            [`${blog}/photos.html`]: `<div class="post-body">${jpegTags.join('')}</div>` } };
    await fs.writeFile(path.join(work, 'fixtures.json'), JSON.stringify(fixture));
    const bundledPhp = path.resolve(__dirname, '../tmp/php-runtime/bin/php.exe');
    const php = process.env.PHP_BINARY || (await fs.stat(bundledPhp).catch(() => null) ? bundledPhp : 'php');
    const result = spawnSync(php, [path.join(__dirname, 'check-wordpress-importer.php'), work], { encoding: 'utf8', timeout: 60000 });
    assert.equal(result.status, 0, result.stdout + result.stderr);
    console.log(result.stdout.trim());
    const receipt = JSON.parse(await fs.readFile(path.join(work, 'result.json'), 'utf8'));
    for (const [volumeIndex, volume] of receipt.volumes.entries()) {
        const pdf = await PDFDocument.load(await fs.readFile(receipt.posts[volume.pdf_id].file));
        assert.equal(pdf.getPageCount(), volume.images.length);
        for (const [index, image] of volume.images.entries()) {
            const page = pdf.getPage(index);
            assert.equal(page.getWidth(), image.width);
            assert.equal(page.getHeight(), image.height);
            if (volumeIndex === 2) {
                const objects = page.node.Resources().lookup(PDFName.of('XObject'));
                const content = pdf.context.lookup(page.node.Contents());
                const commands = Buffer.from(decodePDFRawStream(content).decode()).toString('latin1');
                const drawn = [...commands.matchAll(/\/(I\d+)\s+Do/g)];
                assert.equal(drawn.length, 1);
                const imageObject = objects.lookup(PDFName.of(drawn[0][1]));
                assert.deepEqual(Buffer.from(imageObject.getContents()), await fs.readFile(jpegFiles[index]));
            }
        }
    }
});
