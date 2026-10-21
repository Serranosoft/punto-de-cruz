const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { PDFDocument } = require('pdf-lib');
const { MAX_PAGES, importIdFor, volumeId } = require('./pattern-books-import');
const { pageFingerprint } = require('./split-wordpress-pattern-books');

async function prepareVolumes(books, out) {
    const volumes = [];
    for (const book of books) {
        const identity = importIdFor(book.sourceUrl);
        if (book.pageCount <= MAX_PAGES) {
            volumes.push({ ...book, importId: identity, coverFilename: book.images[0].filename });
            continue;
        }
        const original = await PDFDocument.load(await fs.readFile(path.join(out, book.folder, book.pdfFilename)));
        assert.equal(original.getPageCount(), book.pageCount, 'Original PDF page count');
        await fs.mkdir(path.join(out, '.volumes'), { recursive: true });
        for (let start = 0, volume = 1; start < book.pageCount; start += MAX_PAGES, volume++) {
            const images = book.images.slice(start, start + MAX_PAGES).map((image, index) => ({ ...image, order: index + 1 }));
            const importId = volumeId(identity, volume);
            const title = `${book.title} - Volumen ${volume}`;
            const doc = await PDFDocument.create();
            const pages = await doc.copyPages(original, images.map((_, index) => start + index));
            pages.forEach(page => doc.addPage(page));
            doc.setTitle(title);
            // Deterministic timestamps keep attachment hashes stable after a retry.
            doc.setCreationDate(original.getCreationDate() || new Date(0));
            doc.setModificationDate(original.getModificationDate() || new Date(0));
            const bytes = await doc.save();
            const check = await PDFDocument.load(bytes);
            assert.deepEqual(check.getPages().map(page => pageFingerprint(check, page)),
                original.getPages().slice(start, start + images.length).map(page => pageFingerprint(original, page)), 'Volume contents/order changed');
            const pdfFilename = `${importId}.pdf`;
            const pdfPath = path.join('.volumes', pdfFilename);
            await fs.writeFile(path.join(out, `${pdfPath}.part`), bytes);
            await fs.rename(path.join(out, `${pdfPath}.part`), path.join(out, pdfPath));
            volumes.push({ ...book, importId, title, images, pageCount: images.length, pdfFilename, pdfPath,
                coverFilename: book.images[0].filename });
        }
    }
    return volumes;
}

module.exports = { prepareVolumes };
