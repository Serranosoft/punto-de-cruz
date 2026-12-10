// Full cross: two front diagonals and two short back passes.
// The 35% allowance follows PhotoCrossStitch's 8 m / six-strand estimate:
// https://photocrossstitch.com/floss-calculator/
export const COUNT_OPTIONS = [
    { label: '11 ct', stitchesPerInch: 11 },
    { label: '14 ct', stitchesPerInch: 14 },
    { label: '16 ct', stitchesPerInch: 16 },
    { label: '18 ct', stitchesPerInch: 18 },
    { label: '28 ct', stitchesPerInch: 14, overTwo: true },
    { label: '32 ct', stitchesPerInch: 16, overTwo: true },
];

export function parseDecimal(value) {
    const text = String(value ?? '').trim().replace(',', '.');
    if (!text || !/^\d+(?:\.\d+)?$/.test(text)) return null;
    const number = Number(text);
    return Number.isFinite(number) ? number : null;
}

export function estimateThreadUsage({ stitches, stitchesPerInch, strands, colors = 1, skeinLength = 8, pricePerSkein = null, otherCost = 0 }) {
    if (!Number.isSafeInteger(stitches) || stitches < 1 ||
        !Number.isFinite(stitchesPerInch) || stitchesPerInch <= 0 ||
        !Number.isInteger(strands) || strands < 1 || strands > 6 ||
        !Number.isSafeInteger(colors) || colors < 1 || colors > stitches ||
        !Number.isFinite(skeinLength) || skeinLength <= 0 ||
        (pricePerSkein !== null && (!Number.isFinite(pricePerSkein) || pricePerSkein < 0)) ||
        !Number.isFinite(otherCost) || otherCost < 0) return null;

    const stitchSizeMetres = 0.0254 / stitchesPerInch;
    const metresPerCross = (2 * Math.SQRT2 + 2) * stitchSizeMetres;
    const wasteAllowance = 0.35;
    const workingMetres = stitches * metresPerCross / (1 - wasteAllowance);
    const singleStrandMetres = workingMetres * strands;
    const skeinEquivalent = singleStrandMetres / (skeinLength * 6);
    const skeinsPerColor = Math.ceil(skeinEquivalent / colors - 1e-10);
    const skeinsToBuy = skeinsPerColor * colors;
    const threadCost = pricePerSkein === null ? null : skeinsToBuy * pricePerSkein;

    return {
        workingMetres,
        skeinEquivalent,
        skeinsPerColor,
        skeinsToBuy,
        threadCost,
        totalCost: threadCost === null ? null : threadCost + otherCost,
        workingMetresPerSkein: skeinLength * 6 / strands,
    };
}
