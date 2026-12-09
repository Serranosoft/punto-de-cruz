import data from '../data/thread-conversions.json';
import brandColors from '../data/thread-brand-colors.json';

export const BRANDS = ['DMC', 'Anchor', 'Madeira', 'Cosmo'];
const FIELDS = { DMC: 'dmc', Anchor: 'anchor', Madeira: 'madeira', Cosmo: 'cosmo' };

function displayColor(brand, code, dmcHex) {
    const ownHex = brandColors[brand]?.[code];
    return { hex: ownHex || dmcHex || null, colorSource: (ownHex || brand === 'DMC') ? 'brand' : 'dmc' };
}

export function normalizeThreadCode(brand, value) {
    const code = String(value || '').trim().toUpperCase().replace(/\s+/g, '');
    if (!code) return '';
    if (brand === 'DMC' && code === 'WHITE') return 'BLANC';
    return code;
}

export function threadKey(brand, code) {
    return `${brand}:${normalizeThreadCode(brand, code)}`;
}

const index = Object.fromEntries(BRANDS.map(brand => [brand, new Map()]));
for (const row of data) {
    for (const brand of BRANDS) {
        const values = brand === 'DMC' ? [{ code: row.dmc }] :
            row[FIELDS[brand]].map(item => typeof item === 'string' ? { code: item } : item);
        for (const item of values) {
            const code = normalizeThreadCode(brand, item.code);
            const matches = index[brand].get(code) || [];
            matches.push({ row, caution: Boolean(item.caution) });
            index[brand].set(code, matches);
        }
    }
}
for (const brand of ['Madeira', 'Cosmo']) {
    for (const code of Object.keys(brandColors[brand])) {
        if (!index[brand].has(code)) index[brand].set(code, [{ row: null, caution: false }]);
    }
}

export function getThread(brand, code) {
    return index[brand]?.get(normalizeThreadCode(brand, code)) || [];
}

export function getBrandThreads(brand) {
    if (!index[brand]) return [];
    return [...index[brand].entries()].map(([code, matches]) => ({
        brand, code, name: brand === 'DMC' ? matches[0].row?.name || '' : '',
        ...displayColor(brand, code, matches.find(match => match.row?.hex)?.row.hex),
    })).sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true }));
}

function rgb(hex) {
    return [1, 3, 5].map(start => parseInt(hex.slice(start, start + 2), 16));
}

function colorDistance(a, b) {
    // Weighted RGB is used only to suggest nearby colors, never as a chart conversion.
    const [r1, g1, b1] = rgb(a);
    const [r2, g2, b2] = rgb(b);
    const meanRed = (r1 + r2) / 2;
    return (2 + meanRed / 256) * (r1 - r2) ** 2 +
        4 * (g1 - g2) ** 2 + (2 + (255 - meanRed) / 256) * (b1 - b2) ** 2;
}

export function convertThread(brand, code, targetBrand) {
    const source = getThread(brand, code);
    if (!source.length || !FIELDS[targetBrand]) return { found: source.length > 0, results: [], alternatives: [] };
    const direct = new Map();
    for (const match of source) {
        if (!match.row) continue;
        const values = targetBrand === 'DMC' ? [{ code: match.row.dmc }] :
            match.row[FIELDS[targetBrand]].map(item => typeof item === 'string' ? { code: item } : item);
        for (const value of values) {
            const target = normalizeThreadCode(targetBrand, value.code);
            if (brand === targetBrand && target !== normalizeThreadCode(brand, code)) continue;
            const previous = direct.get(target);
            direct.set(target, {
                brand: targetBrand, code: target,
                ...displayColor(targetBrand, target, match.row.hex || previous?.hex),
                via: match.row.dmc,
                caution: Boolean(match.caution || value.caution || previous?.caution),
                type: brand === 'Cosmo' || targetBrand === 'Cosmo' ? 'similar' : 'chart',
            });
        }
    }
    const results = [...direct.values()];
    if (results.length) return { found: true, results, alternatives: [] };

    const sourceColors = source.map(match => displayColor(brand, normalizeThreadCode(brand, code), match.row?.hex).hex).filter(Boolean);
    const alternatives = sourceColors.length ? data
        .filter(row => row.hex && row[FIELDS[targetBrand]].length && !source.some(match => match.row?.dmc === row.dmc))
        .map(row => ({ row, distance: Math.min(...sourceColors.map(hex => colorDistance(hex, row.hex))) }))
        .sort((a, b) => a.distance - b.distance)
        .slice(0, 3)
        .flatMap(({ row }) => (targetBrand === 'DMC' ? [{ code: row.dmc }] :
            row[FIELDS[targetBrand]].map(item => typeof item === 'string' ? { code: item } : item).slice(0, 1))
            .map(item => ({ brand: targetBrand, code: item.code, ...displayColor(targetBrand, item.code, row.hex), via: row.dmc, type: 'visual', caution: true }))) : [];
    return { found: true, results: [], alternatives };
}
