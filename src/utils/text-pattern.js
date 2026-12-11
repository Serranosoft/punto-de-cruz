// Original 5 × 7 stitch alphabet. Each filled pixel becomes one or more full crosses.
const GLYPHS = {
    A: '.###./#...#/#...#/#####/#...#/#...#/#...#',
    B: '####./#...#/#...#/####./#...#/#...#/####.',
    C: '.####/#..../#..../#..../#..../#..../.####',
    D: '####./#...#/#...#/#...#/#...#/#...#/####.',
    E: '#####/#..../#..../####./#..../#..../#####',
    F: '#####/#..../#..../####./#..../#..../#....',
    G: '.####/#..../#..../#.###/#...#/#...#/.###.',
    H: '#...#/#...#/#...#/#####/#...#/#...#/#...#',
    I: '#####/..#../..#../..#../..#../..#../#####',
    J: '..###/...#./...#./...#./#..#./#..#./.##..',
    K: '#...#/#..#./#.#../##.../#.#../#..#./#...#',
    L: '#..../#..../#..../#..../#..../#..../#####',
    M: '#...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#',
    N: '#...#/##..#/#.#.#/#..##/#...#/#...#/#...#',
    O: '.###./#...#/#...#/#...#/#...#/#...#/.###.',
    P: '####./#...#/#...#/####./#..../#..../#....',
    Q: '.###./#...#/#...#/#...#/#.#.#/#..#./.##.#',
    R: '####./#...#/#...#/####./#.#../#..#./#...#',
    S: '.####/#..../#..../.###./....#/....#/####.',
    T: '#####/..#../..#../..#../..#../..#../..#..',
    U: '#...#/#...#/#...#/#...#/#...#/#...#/.###.',
    V: '#...#/#...#/#...#/#...#/#...#/.#.#./..#..',
    W: '#...#/#...#/#...#/#.#.#/#.#.#/##.##/#...#',
    X: '#...#/#...#/.#.#./..#../.#.#./#...#/#...#',
    Y: '#...#/#...#/.#.#./..#../..#../..#../..#..',
    Z: '#####/....#/...#./..#../.#.../#..../#####',
    a: '...../...../.###./....#/#####/#...#/.####',
    b: '#..../#..../####./#...#/#...#/#...#/####.',
    c: '...../...../.####/#..../#..../#..../.####',
    d: '....#/....#/.####/#...#/#...#/#...#/.####',
    e: '...../...../.###./#...#/#####/#..../.####',
    f: '..##./.#..#/.#.../###../.#.../.#.../.#...',
    g: '...../.####/#...#/#...#/.####/....#/####.',
    h: '#..../#..../####./#...#/#...#/#...#/#...#',
    i: '..#../...../.##../..#../..#../..#../.###.',
    j: '...#./...../..##./...#./...#./#..#./.##..',
    k: '#..../#..../#..#./#.#../##.../#.#../#..#.',
    l: '.##../..#../..#../..#../..#../..#../.###.',
    m: '...../...../##.#./#.#.#/#.#.#/#...#/#...#',
    n: '...../...../####./#...#/#...#/#...#/#...#',
    o: '...../...../.###./#...#/#...#/#...#/.###.',
    p: '...../####./#...#/#...#/####./#..../#....',
    q: '...../.####/#...#/#...#/.####/....#/....#',
    r: '...../...../#.##./##..#/#..../#..../#....',
    s: '...../...../.####/#..../.###./....#/####.',
    t: '.#.../.#.../###../.#.../.#.../.#..#/.###.',
    u: '...../...../#...#/#...#/#...#/#..##/.##.#',
    v: '...../...../#...#/#...#/#...#/.#.#./..#..',
    w: '...../...../#...#/#...#/#.#.#/##.##/#...#',
    x: '...../...../#...#/.#.#./..#../.#.#./#...#',
    y: '...../#...#/#...#/#...#/.####/....#/####.',
    z: '...../...../#####/...#./..#../.#.../#####',
    0: '.###./#...#/#..##/#.#.#/##..#/#...#/.###.',
    1: '..#../.##../..#../..#../..#../..#../.###.',
    2: '.###./#...#/....#/...#./..#../.#.../#####',
    3: '####./....#/....#/.###./....#/....#/####.',
    4: '...#./..##./.#.#./#..#./#####/...#./...#.',
    5: '#####/#..../#..../####./....#/....#/####.',
    6: '.###./#..../#..../####./#...#/#...#/.###.',
    7: '#####/....#/...#./..#../.#.../.#.../.#...',
    8: '.###./#...#/#...#/.###./#...#/#...#/.###.',
    9: '.###./#...#/#...#/.####/....#/....#/.###.',
    ' ': '...../...../...../...../...../...../.....',
    '.': '...../...../...../...../...../.##../.##..',
    ',': '...../...../...../...../.##../.##../.#...',
    ':': '...../.##../.##../...../.##../.##../.....',
    ';': '...../.##../.##../...../.##../.##../.#...',
    '-': '...../...../...../.###./...../...../.....',
    '/': '....#/...#./...#./..#../.#.../#..../.....',
    '&': '.##../#..#./#.#../.##.#/#..#./#..#./.##.#',
    '!': '..#../..#../..#../..#../..#../...../..#..',
    '¡': '..#../...../..#../..#../..#../..#../..#..',
    '?': '.###./#...#/....#/...#./..#../...../..#..',
    '¿': '..#../...../..#../.#.../#..../#...#/.###.',
    "'": '..#../..#../.#.../...../...../...../.....',
    '"': '.#.#./.#.#./#.#.#/...../...../...../.....',
    '_': '...../...../...../...../...../...../#####',
    '(': '...#./..#../.#.../.#.../.#.../..#../...#.',
    ')': '.#.../..#../...#./...#./...#./..#../.#...',
    '+': '...../..#../..#../#####/..#../..#../.....',
};

const MOTIFS = {
    heart: ['.#.#.', '#####', '#####', '.###.', '..#..'],
    star: ['..#..', '#.#.#', '.###.', '#.#.#', '..#..'],
};

const MARKS = { '\u0301': ['...#.', '..#..'], '\u0300': ['.#...', '..#..'], '\u0308': ['.#.#.', '.....'], '\u0303': ['.#.#.', '#.#.#'], '\u0302': ['.#.#.', '#...#'] };

export const TEXT_FONTS = ['classic', 'bold', 'serif'];
export const TEXT_SIZES = [1, 2, 3];
export const TEXT_FRAMES = ['none', 'line', 'double', 'dots'];
export const TEXT_MOTIFS = ['none', 'heart', 'star'];

function glyphFor(character, font) {
    const decomposed = character.normalize('NFD');
    const base = decomposed[0];
    const rows = (GLYPHS[base] || GLYPHS['?']).split('/').map(row => [...row].map(pixel => pixel === '#'));
    const marks = decomposed.slice(1);
    const accent = MARKS[[...marks].find(mark => MARKS[mark])] || ['.....', '.....'];
    let matrix = [...accent.map(row => [...row].map(pixel => pixel === '#')), ...rows];
    if (font === 'bold') matrix = matrix.map(row => [...row, false].map((pixel, index) => pixel || (index > 0 && row[index - 1])));
    if (font === 'serif') matrix = matrix.map((row, y) => {
        const padded = [false, ...row, false];
        if (y === 2 || y === 8) row.forEach((pixel, x) => {
            if (pixel) { padded[x] = true; padded[x + 2] = true; }
        });
        return padded;
    });
    return matrix;
}

function lineWidth(line, font, size) {
    return [...line].reduce((width, character) => width + (glyphFor(character, font)[0].length + 1) * size, 0) - (line ? size : 0);
}

function wrapText(text, font, size) {
    const lines = [];
    for (const paragraph of text.split('\n')) {
        if (!paragraph.trim()) { lines.push(''); continue; }
        let line = '';
        for (const word of paragraph.trim().split(/\s+/)) {
            const candidate = line ? `${line} ${word}` : word;
            if (lineWidth(candidate, font, size) <= 180) { line = candidate; continue; }
            if (line) { lines.push(line); line = ''; }
            for (const character of word) {
                if (line && lineWidth(line + character, font, size) > 180) { lines.push(line); line = ''; }
                line += character;
            }
        }
        lines.push(line);
    }
    return lines;
}

export function buildTextPattern(text, { font = 'classic', size = 1, frame = 'none', motif = 'none' } = {}) {
    const value = String(text || '').replace(/\r/g, '').trim();
    if (!value || value.length > 120 || !TEXT_FONTS.includes(font) || !TEXT_SIZES.includes(size) ||
        !TEXT_FRAMES.includes(frame) || !TEXT_MOTIFS.includes(motif)) return null;
    const lines = wrapText(value, font, size);
    const textWidth = Math.max(...lines.map(line => Math.max(0, lineWidth(line, font, size))));
    const textHeight = lines.length * 9 * size + (lines.length - 1) * 3 * size;
    const padding = motif === 'none' ? (frame === 'none' ? 2 : 4) : 9;
    const width = Math.max(textWidth + padding * 2, motif === 'none' ? 1 : 19);
    const height = textHeight + padding * 2;
    const cells = Array.from({ length: height }, () => Array(width).fill(null));
    const put = (x, y, kind) => { if (x >= 0 && x < width && y >= 0 && y < height) cells[y][x] = kind; };

    let y = padding;
    for (const line of lines) {
        let x = padding + Math.floor((textWidth - lineWidth(line, font, size)) / 2);
        for (const character of line) {
            const glyph = glyphFor(character, font);
            glyph.forEach((row, gy) => row.forEach((pixel, gx) => {
                if (pixel) for (let dy = 0; dy < size; dy++) for (let dx = 0; dx < size; dx++) put(x + gx * size + dx, y + gy * size + dy, 'text');
            }));
            x += (glyph[0].length + 1) * size;
        }
        y += 12 * size;
    }

    if (frame !== 'none') {
        const drawFrame = inset => {
            for (let x = inset; x < width - inset; x++) {
                if (frame !== 'dots' || x % 2 === 0) { put(x, inset, 'accent'); put(x, height - 1 - inset, 'accent'); }
            }
            for (let y = inset; y < height - inset; y++) {
                if (frame !== 'dots' || y % 2 === 0) { put(inset, y, 'accent'); put(width - 1 - inset, y, 'accent'); }
            }
        };
        drawFrame(1);
        if (frame === 'double') drawFrame(3);
    }

    if (motif !== 'none') {
        const motifRows = MOTIFS[motif];
        for (const [ox, oy] of [[2, 2], [width - 7, 2], [2, height - 7], [width - 7, height - 7]]) {
            motifRows.forEach((row, my) => [...row].forEach((pixel, mx) => { if (pixel === '#') put(ox + mx, oy + my, 'accent'); }));
        }
    }

    const stitches = [];
    cells.forEach((row, cy) => row.forEach((kind, cx) => { if (kind) stitches.push({ x: cx, y: cy, kind }); }));
    return {
        width, height, cells, stitches,
        textStitches: stitches.filter(stitch => stitch.kind === 'text').length,
        accentStitches: stitches.filter(stitch => stitch.kind === 'accent').length,
        lines,
    };
}
