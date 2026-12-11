const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const safeColor = value => /^#[0-9a-f]{6}$/i.test(value) ? value : '#333333';

export function textPatternPdfHtml(pattern, text, textColor, accentColor, copy) {
    if (!pattern?.cells?.length) throw new Error('Empty text pattern');
    const main = safeColor(textColor);
    const accent = safeColor(accentColor);
    const columnsPerPage = 48;
    const rowsPerPage = 58;
    const pageColumns = Math.ceil(pattern.width / columnsPerPage);
    const pageRows = Math.ceil(pattern.height / rowsPerPage);
    const pages = [];

    for (let pageY = 0; pageY < pageRows; pageY++) for (let pageX = 0; pageX < pageColumns; pageX++) {
        const startX = pageX * columnsPerPage;
        const startY = pageY * rowsPerPage;
        const columns = Math.min(columnsPerPage, pattern.width - startX);
        const rows = Math.min(rowsPerPage, pattern.height - startY);
        const svg = [`<svg xmlns="http://www.w3.org/2000/svg" width="${columns * 3.4 + 8}mm" height="${rows * 3.4 + 8}mm" viewBox="0 0 ${columns * 10 + 24} ${rows * 10 + 24}">`,
            `<rect x="20" y="20" width="${columns * 10}" height="${rows * 10}" fill="white"/>`];

        for (let x = 0; x <= columns; x++) {
            const global = startX + x;
            svg.push(`<line x1="${20 + x * 10}" y1="20" x2="${20 + x * 10}" y2="${20 + rows * 10}" stroke="${global % 10 === 0 ? '#777' : '#d8d8d8'}" stroke-width="${global % 10 === 0 ? 1.2 : 0.45}"/>`);
            if (x < columns && (global + 1) % 10 === 0) svg.push(`<text x="${25 + x * 10}" y="15" text-anchor="middle" font-size="8" fill="#555">${global + 1}</text>`);
        }
        for (let y = 0; y <= rows; y++) {
            const global = startY + y;
            svg.push(`<line x1="20" y1="${20 + y * 10}" x2="${20 + columns * 10}" y2="${20 + y * 10}" stroke="${global % 10 === 0 ? '#777' : '#d8d8d8'}" stroke-width="${global % 10 === 0 ? 1.2 : 0.45}"/>`);
            if (y < rows && (global + 1) % 10 === 0) svg.push(`<text x="15" y="${27 + y * 10}" text-anchor="end" font-size="8" fill="#555">${global + 1}</text>`);
        }

        for (let y = 0; y < rows; y++) for (let x = 0; x < columns; x++) {
            const kind = pattern.cells[startY + y][startX + x];
            if (kind === 'text') svg.push(`<path d="M${22 + x * 10} ${22 + y * 10}l6 6m0 -6l-6 6" fill="none" stroke="${main}" stroke-width="1.7" stroke-linecap="round"/>`);
            if (kind === 'accent') svg.push(`<circle cx="${25 + x * 10}" cy="${25 + y * 10}" r="2.7" fill="${accent}"/>`);
        }
        svg.push('</svg>');
        const pageNumber = pageY * pageColumns + pageX + 1;
        pages.push(`<section class="page">
            <h1>${escapeHtml(copy.title)}</h1>
            <p class="design">${escapeHtml(text)}</p>
            <p class="meta">${escapeHtml(copy.page)} ${pageNumber}/${pageColumns * pageRows} · ${escapeHtml(copy.columns)} ${startX + 1}–${startX + columns} · ${escapeHtml(copy.rows)} ${startY + 1}–${startY + rows}</p>
            ${svg.join('')}
            <div class="legend"><span><b style="color:${main}">×</b> ${escapeHtml(copy.textStitches)}</span><span><b style="color:${accent}">●</b> ${escapeHtml(copy.decorStitches)}</span></div>
            <p class="summary">${pattern.width} × ${pattern.height} ${escapeHtml(copy.stitches)} · ${escapeHtml(copy.total)}: ${pattern.stitches.length} ${escapeHtml(copy.stitches)}</p>
        </section>`);
    }

    return `<!doctype html><html><head><meta charset="utf-8"><style>
        @page { size: A4 portrait; margin: 13mm; }
        body { margin: 0; color: #30201c; font-family: Arial, sans-serif; }
        .page { page-break-after: always; break-after: page; }
        .page:last-child { page-break-after: auto; break-after: auto; }
        h1 { font-size: 17pt; margin: 0 0 2mm; }
        .design { white-space: pre-wrap; font-size: 10pt; margin: 0 0 2mm; }
        .meta, .summary { font-size: 8pt; color: #5d5550; margin: 0 0 3mm; }
        svg { display: block; max-width: 100%; }
        .legend { display: flex; gap: 8mm; font-size: 9pt; margin: 3mm 0 2mm; }
        .legend b { font-size: 14pt; vertical-align: middle; }
    </style></head><body>${pages.join('')}</body></html>`;
}
