const { parseOptions } = require('./pattern-books-import');
const { main: scrape } = require('./scrape-pattern-books');
const { main: upload } = require('./upload-pattern-books');

async function main() {
    const options = parseOptions(process.argv.slice(2));
    if (!options.dryRun && (!process.env.WP_USERNAME || !process.env.WP_APP_PASSWORD?.trim())) {
        throw new Error('Define WP_USERNAME y WP_APP_PASSWORD para publicar, o usa --dry-run para previsualizar novedades.');
    }
    await scrape(options);
    if (!options.dryRun) await upload();
}

if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
module.exports = { main };
