const test = require('node:test');
const assert = require('node:assert/strict');

const load = () => Promise.all([
    import('../src/utils/text-pattern.js'),
    import('../src/utils/text-pattern-pdf.js'),
    import('../src/utils/text-pattern-copy.js'),
]);

test('lettering, accents, size and decoration change the stitch chart', async () => {
    const [{ buildTextPattern }] = await load();
    const plain = buildTextPattern('Maria', { font: 'classic', size: 1 });
    const accented = buildTextPattern('María', { font: 'classic', size: 1 });
    const large = buildTextPattern('María', { font: 'bold', size: 2, frame: 'double', motif: 'heart' });
    assert.ok(plain.textStitches > 0);
    assert.notEqual(plain.textStitches, accented.textStitches);
    assert.ok(large.width > accented.width);
    assert.ok(large.height > accented.height);
    assert.ok(large.accentStitches > 0);
    assert.ok(large.cells.every(row => row.length === large.width));
});

test('long text wraps and PDF is tiled without injecting user markup', async () => {
    const [{ buildTextPattern }, { textPatternPdfHtml }, { textPatternCopy }] = await load();
    const text = 'Ana y José 12/06/2026 <regalo> '.repeat(3).trim();
    const pattern = buildTextPattern(text, { font: 'serif', size: 2, frame: 'line', motif: 'star' });
    assert.ok(pattern.lines.length > 1);
    assert.ok(pattern.width <= 198);
    const html = textPatternPdfHtml(pattern, text, '#4F5F91', '#D35400', textPatternCopy('es'));
    assert.match(html, /Página 1\//);
    assert.match(html, /Página 2\//);
    assert.match(html, /&lt;regalo&gt;/);
    assert.doesNotMatch(html, /<regalo>/);
    assert.match(html, new RegExp(`Total: ${pattern.stitches.length} puntadas`));
    assert.match(html, /<svg/);
});

test('empty or invalid designs are rejected', async () => {
    const [{ buildTextPattern }] = await load();
    assert.equal(buildTextPattern('   '), null);
    assert.equal(buildTextPattern('A'.repeat(121)), null);
    assert.equal(buildTextPattern('Ana', { font: 'unknown' }), null);
});
