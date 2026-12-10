const test = require('node:test');
const assert = require('node:assert/strict');

const load = () => import('../src/utils/thread-usage.js');

test('14 count and two strands match the published skein range', async () => {
    const { estimateThreadUsage } = await load();
    const oneSkein = estimateThreadUsage({ stitches: 1750, stitchesPerInch: 14, strands: 2 });
    const twoSkeins = estimateThreadUsage({ stitches: 1850, stitchesPerInch: 14, strands: 2 });
    assert.equal(oneSkein.skeinsToBuy, 1);
    assert.equal(twoSkeins.skeinsToBuy, 2);
    assert.ok(oneSkein.workingMetres > 23);
    assert.ok(oneSkein.workingMetres < 24);
});

test('project estimate rounds skeins by color and includes optional costs', async () => {
    const { estimateThreadUsage } = await load();
    const result = estimateThreadUsage({
        stitches: 3000, stitchesPerInch: 14, strands: 2, colors: 3,
        pricePerSkein: 1.8, otherCost: 5,
    });
    assert.equal(result.skeinsPerColor, 1);
    assert.equal(result.skeinsToBuy, 3);
    assert.equal(result.threadCost, 5.4);
    assert.equal(result.totalCost, 10.4);
    assert.equal(result.workingMetresPerSkein, 24);
});

test('fabric over two, longer skeins, decimal input and invalid values', async () => {
    const { COUNT_OPTIONS, estimateThreadUsage, parseDecimal } = await load();
    assert.equal(parseDecimal('1,80'), 1.8);
    assert.equal(parseDecimal('1.80'), 1.8);
    assert.equal(parseDecimal('abc'), null);
    const overTwo = COUNT_OPTIONS.find(option => option.label.startsWith('28 ct'));
    assert.equal(overTwo.stitchesPerInch, 14);
    assert.equal(estimateThreadUsage({ stitches: 4000, stitchesPerInch: 14, strands: 2 }).skeinsToBuy, 3);
    assert.equal(estimateThreadUsage({ stitches: 4000, stitchesPerInch: 14, strands: 2, skeinLength: 10 }).skeinsToBuy, 2);
    assert.equal(estimateThreadUsage({ stitches: 2, stitchesPerInch: 14, strands: 2, colors: 3 }), null);
});
