const test = require('node:test');
const assert = require('node:assert/strict');

const load = () => import('../src/utils/needle-advisor.js');

test('Aida and fabric stitched over two threads yield the same stitch size', async () => {
    const { getNeedleRecommendation } = await load();
    const aida = getNeedleRecommendation('aida', 14);
    const linen = getNeedleRecommendation('linen', 28);
    const evenweave = getNeedleRecommendation('evenweave', 28);
    assert.equal(aida.needle, 24);
    assert.equal(aida.strands, '2');
    assert.equal(aida.stitchCount, linen.stitchCount);
    assert.equal(linen.needle, evenweave.needle);
    assert.equal(linen.overTwo, true);
});

test('every selectable fabric and count has a recommendation', async () => {
    const { FABRIC_COUNTS, getNeedleRecommendation } = await load();
    for (const [fabric, counts] of Object.entries(FABRIC_COUNTS)) {
        for (const count of counts) {
            const result = getNeedleRecommendation(fabric, count);
            assert.ok(result?.needle && result?.strands && result?.coverage, `${fabric} ${count}`);
        }
    }
    assert.equal(getNeedleRecommendation('aida', 28), null);
    assert.equal(getNeedleRecommendation('unknown', 14), null);
});
