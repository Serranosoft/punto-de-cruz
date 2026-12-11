const test = require('node:test');
const assert = require('node:assert/strict');

const load = () => import('../src/utils/stitching-time.js');

test('estimates hours and counts a partial final day from today', async () => {
    const { estimateStitchingTime } = await load();
    const result = estimateStitchingTime({
        stitches: 300, stitchesPerMinute: 2, minutesPerDay: 60,
        startDate: new Date(2026, 11, 31),
    });
    assert.equal(result.totalHours, 2.5);
    assert.equal(result.days, 3);
    assert.deepEqual(
        [result.finishDate.getFullYear(), result.finishDate.getMonth(), result.finishDate.getDate()],
        [2027, 0, 2],
    );
});

test('rejects invalid values and derives the measured pace after thirty seconds', async () => {
    const { estimateStitchingTime, measuredStitchesPerMinute } = await load();
    assert.equal(estimateStitchingTime({ stitches: 0, stitchesPerMinute: 2, minutesPerDay: 60 }), null);
    assert.equal(estimateStitchingTime({ stitches: 100, stitchesPerMinute: 0, minutesPerDay: 60 }), null);
    assert.equal(estimateStitchingTime({ stitches: 100, stitchesPerMinute: 2, minutesPerDay: 1441 }), null);
    assert.equal(measuredStitchesPerMinute(10, 29000), null);
    assert.equal(measuredStitchesPerMinute(0, 60000), null);
    assert.equal(measuredStitchesPerMinute(10, 300000), 2);
});
