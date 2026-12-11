export function estimateStitchingTime({ stitches, stitchesPerMinute, minutesPerDay, startDate = new Date() }) {
    if (!Number.isSafeInteger(stitches) || stitches < 1 ||
        !Number.isFinite(stitchesPerMinute) || stitchesPerMinute <= 0 ||
        !Number.isFinite(minutesPerDay) || minutesPerDay <= 0 || minutesPerDay > 1440 ||
        !(startDate instanceof Date) || !Number.isFinite(startDate.getTime())) return null;

    const totalMinutes = stitches / stitchesPerMinute;
    const days = Math.ceil(totalMinutes / minutesPerDay);
    const finishDate = new Date(startDate.getFullYear(), startDate.getMonth(), startDate.getDate() + days - 1);
    if (!Number.isFinite(finishDate.getTime())) return null;

    return { totalHours: totalMinutes / 60, days, finishDate };
}

export function measuredStitchesPerMinute(stitches, elapsedMs) {
    if (!Number.isSafeInteger(stitches) || stitches < 1 ||
        !Number.isFinite(elapsedMs) || elapsedMs < 30000) return null;
    return stitches * 60000 / elapsedMs;
}
