import { BRANDS, getBrandThreads, threadKey } from './thread-catalog';
import { DMC_COLORS } from './dmc';

const catalog = BRANDS.flatMap(brand => getBrandThreads(brand));
const known = new Set(catalog.map(thread => threadKey(thread.brand, thread.code)));
const extraDmc = DMC_COLORS.map(thread => ({ ...thread, brand: 'DMC', code: thread.code.toUpperCase() }))
    .filter(thread => !known.has(threadKey(thread.brand, thread.code)));
const allThreads = [...catalog, ...extraDmc].filter(thread => /^#[0-9a-f]{6}$/i.test(thread.hex || ''));

export const PALETTE_THEMES = {
    christmas: ['#9e2533', '#276344', '#d2ab5c', '#f4eee0', '#5b3035', '#7b9b75', '#b25544', '#485b7a'],
    autumn: ['#9d4929', '#d39341', '#657249', '#6c4333', '#e4c995', '#a7653f', '#434c39', '#c7a46d'],
    vintage: ['#9d7775', '#b9a880', '#6b7b76', '#e2d5bd', '#6b505c', '#ad8969', '#798c91', '#d7b4a1'],
    pastel: ['#e9b9bd', '#b9d1c9', '#c6b8da', '#f2dda7', '#b7d6e7', '#d6c6ad', '#e8cad8', '#cbd3ac'],
    nature: ['#3d6348', '#9caa74', '#846747', '#d2b582', '#69968b', '#a45d4c', '#d7d0ac', '#495a41'],
};

export function paletteCandidates(inventory, stashOnly = false) {
    if (!stashOnly) return allThreads.filter(thread => thread.brand === 'DMC');
    return allThreads.filter(thread => Number(inventory?.[threadKey(thread.brand, thread.code)]) > 0);
}

function rgb(hex) { return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)); }
function channel(value) { return Math.max(0, Math.min(255, Math.round(value))); }
function hexFromRgb(values) { return `#${values.map(value => channel(value).toString(16).padStart(2, '0')).join('')}`.toUpperCase(); }

function hslToHex(hue, saturation, lightness) {
    const h = ((hue % 360) + 360) % 360 / 60;
    const c = (1 - Math.abs(2 * lightness - 1)) * saturation;
    const x = c * (1 - Math.abs(h % 2 - 1));
    const segments = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]];
    return hexFromRgb(segments[Math.floor(h)].map(value => (value + lightness - c / 2) * 255));
}

function distance(first, second) {
    const a = rgb(first);
    const b = rgb(second);
    const red = (a[0] + b[0]) / 2;
    return (2 + red / 256) * (a[0] - b[0]) ** 2 + 4 * (a[1] - b[1]) ** 2 +
        (2 + (255 - red) / 256) * (a[2] - b[2]) ** 2;
}

export function paletteTargets({ mode, theme = 'christmas', count = 5, seed = Math.random() }) {
    const size = Math.max(3, Math.min(8, Math.round(count)));
    if (mode === 'theme') {
        const colors = PALETTE_THEMES[theme] || PALETTE_THEMES.christmas;
        return Array.from({ length: size }, (_, i) => colors[i % colors.length]);
    }
    const hue = Math.floor(seed * 360);
    return Array.from({ length: size }, (_, i) => {
        if (mode === 'complementary')
            return hslToHex(hue + (i % 2) * 180 + Math.floor(i / 2) * 9, 0.43 + (i % 3) * 0.1, 0.37 + Math.floor(i / 2) * 0.09);
        if (mode === 'analogous')
            return hslToHex(hue + (i - (size - 1) / 2) * 13, 0.36 + (i % 3) * 0.1, 0.37 + (i % 4) * 0.1);
        return hslToHex(hue + i * 137.5, 0.34 + (i % 3) * 0.12, 0.34 + (i % 4) * 0.12);
    });
}

export function matchPalette(targets, candidates) {
    const available = candidates.filter(thread => /^#[0-9a-f]{6}$/i.test(thread.hex || ''));
    const selected = [];
    const used = new Set();
    for (const target of targets) {
        if (!/^#[0-9a-f]{6}$/i.test(target)) continue;
        let best = null;
        let score = Infinity;
        for (const thread of available) {
            const key = threadKey(thread.brand, thread.code);
            if (used.has(key)) continue;
            // Discourage nearly identical swatches when a comparable distinct color exists.
            const similarity = selected.length ? Math.min(...selected.map(item => distance(item.hex, thread.hex))) : Infinity;
            const candidateScore = distance(target, thread.hex) + (similarity < 1300 ? 3500 : 0);
            if (candidateScore < score) { best = thread; score = candidateScore; }
        }
        if (!best) break;
        selected.push({ brand: best.brand, code: best.code, name: best.name || '', hex: best.hex });
        used.add(threadKey(best.brand, best.code));
    }
    return selected;
}
