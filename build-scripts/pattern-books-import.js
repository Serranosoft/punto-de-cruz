const { createHash } = require('node:crypto');

const DEFAULT_WP_URL = 'https://mollydigital.manu-scholz.com';
const MAX_PAGES = 25;
const importIdFor = sourceUrl => createHash('sha256').update(sourceUrl).digest('hex').slice(0, 16);
const baseImportId = identity => identity?.replace(/-vol-\d+$/, '');
const volumeId = (identity, volume) => volume === 1 ? identity : `${identity}-vol-${volume}`;

function wordpressBase(value = process.env.WP_URL || DEFAULT_WP_URL) {
    const url = new URL(value);
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
        throw new Error('WP_URL debe ser una URL HTTPS sin credenciales ni parámetros.');
    }
    return url.href.replace(/\/$/, '');
}

function preferredTheme(theme = 'auto', date = new Date()) {
    if (!['auto', 'halloween', 'christmas', 'all'].includes(theme)) throw new Error('El tema debe ser auto, halloween, christmas o all.');
    const month = new Intl.DateTimeFormat('en', { timeZone: 'Europe/Madrid', month: '2-digit' }).format(date);
    return theme === 'auto' ? (month === '10' ? 'halloween' : month === '12' ? 'christmas' : 'all') : theme;
}

function parseOptions(args) {
    const options = { limit: 10, theme: 'auto', dryRun: false };
    for (let index = 0; index < args.length; index++) {
        const arg = args[index];
        if (arg === '--dry-run') options.dryRun = true;
        else if (arg === '--limit') options.limit = Number(args[++index]);
        else if (arg === '--theme') {
            options.theme = args[++index];
            if (!options.theme) throw new Error('Falta el valor de --theme.');
        }
        else throw new Error(`Argumento desconocido: ${arg}. Usa --limit N, --theme auto|halloween|christmas|all o --dry-run.`);
    }
    if (!Number.isInteger(options.limit) || options.limit < 1 || options.limit > 100) throw new Error('El límite debe estar entre 1 y 100.');
    preferredTheme(options.theme);
    return options;
}

async function publishedCatalog(base, fetchImpl = fetch) {
    const response = await fetchImpl(`${base}/wp-json/pattern-books/v1/books`, { signal: AbortSignal.timeout(45000), redirect: 'error' });
    if (!response.ok) throw new Error(`No se puede comprobar el catálogo de WordPress (HTTP ${response.status}).`);
    const catalog = await response.json();
    if (!Array.isArray(catalog.books)) throw new Error('Catálogo de WordPress inválido.');
    const ids = new Set();
    for (const book of catalog.books) {
        if (!book.id || !Array.isArray(book.images) || !book.images.length || book.images.length !== book.pageCount ||
            !/^https:\/\//.test(book.pdfUrl || '') || (book.importId && ids.has(book.importId))) {
            throw new Error('Libro inválido o identidad duplicada en WordPress.');
        }
        if (book.importId) ids.add(book.importId);
    }
    return catalog;
}

function isFullyPublished(book, publishedIds) {
    const identity = importIdFor(book.sourceUrl);
    return Array.from({ length: Math.ceil(book.pageCount / MAX_PAGES) }, (_, index) => volumeId(identity, index + 1))
        .every(id => publishedIds.has(id));
}

module.exports = { DEFAULT_WP_URL, MAX_PAGES, importIdFor, baseImportId, volumeId, wordpressBase, preferredTheme, parseOptions, publishedCatalog, isFullyPublished };
