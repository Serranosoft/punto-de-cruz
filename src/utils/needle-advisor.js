export const FABRIC_COUNTS = {
    aida: [11, 14, 16, 18],
    linen: [25, 28, 32, 36],
    evenweave: [25, 28, 32, 36],
};

// Starting points for stranded cotton, cross stitch over one Aida block or two linen/evenweave threads.
// Needle/count and strand guidance: https://blog.woolwarehouse.co.uk/wp-content/uploads/2024/04/FAQs-Needlecraft-pdf.pdf
// Coverage variations: https://flossfield.com/cross-stitch/guides/how-many-strands/
const RECOMMENDATIONS = {
    11: { needle: 22, strands: '3', coverage: 'wide' },
    12.5: { needle: 24, strands: '2', coverage: 'wide' },
    14: { needle: 24, strands: '2', coverage: 'medium' },
    16: { needle: 26, strands: '2', coverage: 'medium' },
    18: { needle: 28, strands: '1–2', coverage: 'fine' },
};

export function getNeedleRecommendation(fabric, count) {
    if (!FABRIC_COUNTS[fabric]?.includes(count)) return null;
    const overTwo = fabric !== 'aida';
    const stitchCount = overTwo ? count / 2 : count;
    return { ...RECOMMENDATIONS[stitchCount], stitchCount, overTwo };
}
