const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const babel = require('@babel/core');

const root = path.resolve(__dirname, '..');
function load(file, dependencies = {}) {
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    const compiled = babel.transformSync(source, { presets: ['babel-preset-expo'], filename: file }).code;
    const module = { exports: {} };
    vm.runInNewContext(compiled, { module, exports: module.exports, require: name => dependencies[name] || require(name), console }, { filename: file });
    return module.exports;
}

const catalog = load('src/utils/thread-catalog.js', {
    '../data/thread-conversions.json': require('../src/data/thread-conversions.json'),
    '../data/thread-brand-colors.json': require('../src/data/thread-brand-colors.json'),
});
const builder = load('src/utils/palette-builder.js', {
    './thread-catalog': catalog,
    './dmc': { DMC_COLORS: [{ code: 'TEST', name: 'Extra', hex: '#123456' }] },
});

test('all palette modes produce requested number of targets', () => {
    for (const mode of ['automatic', 'complementary', 'analogous', 'theme']) {
        const targets = builder.paletteTargets({ mode, theme: 'christmas', count: 6, seed: 0.3 });
        assert.equal(targets.length, 6);
        assert.ok(targets.every(hex => /^#[0-9a-f]{6}$/i.test(hex)));
    }
    assert.equal(builder.paletteTargets({ mode: 'theme', theme: 'christmas', count: 5 })[0], '#9e2533');
});

test('stash-only uses owned references from all brands', () => {
    const candidates = builder.paletteCandidates({ 'DMC:321': 2, 'Anchor:403': 1, 'DMC:310': 0, 'DMC:TEST': 1 }, true);
    const keys = candidates.map(item => `${item.brand}:${item.code}`);
    assert.ok(keys.includes('DMC:321'));
    assert.ok(keys.includes('Anchor:403'));
    assert.ok(keys.includes('DMC:TEST'));
    assert.ok(!keys.includes('DMC:310'));
    assert.ok(builder.paletteCandidates({}, false).every(item => item.brand === 'DMC'));
});

test('palette matching never invents or repeats a thread, even with a small stash', () => {
    const available = builder.paletteCandidates({ 'DMC:321': 1, 'Anchor:403': 1 }, true);
    const result = builder.matchPalette(['#ff0000', '#000000', '#ffffff', '#00ff00'], available);
    assert.equal(result.length, 2);
    assert.equal(new Set(result.map(item => `${item.brand}:${item.code}`)).size, 2);
    assert.ok(result.every(item => available.some(candidate => candidate.brand === item.brand && candidate.code === item.code)));
});

test('photo extractor keeps image data inside local HTML and exposes only colors', () => {
    const { palettePhotoHtml } = load('src/utils/palette-photo.js');
    const html = palettePhotoHtml('QUJD', 8);
    assert.ok(html.includes('data:image/jpeg;base64,QUJD'));
    assert.ok(html.includes('ReactNativeWebView.postMessage'));
    assert.ok(!html.includes('fetch('));
    const pixels = new Uint8ClampedArray(80 * 80 * 4);
    for (let i = 0; i < pixels.length; i += 4) {
        pixels[i] = i < pixels.length / 2 ? 200 : 20;
        pixels[i + 1] = i < pixels.length / 2 ? 30 : 150;
        pixels[i + 2] = 40;
        pixels[i + 3] = 255;
    }
    let message;
    class Image {
        set src(value) { assert.ok(value.startsWith('data:image/jpeg;base64,')); this.onload(); }
    }
    vm.runInNewContext(html.match(/<script>([\s\S]*)<\/script>/)[1], {
        Image,
        document: { createElement: () => ({ getContext: () => ({ drawImage() {}, getImageData: () => ({ data: pixels }) }) }) },
        window: { ReactNativeWebView: { postMessage: value => { message = JSON.parse(value); } } },
    });
    assert.ok(message.colors.includes('#c81e28'));
    assert.ok(message.colors.includes('#149628'));
});

test('favorites survive a reload and deletion', async () => {
    const storage = new Map();
    const AsyncStorage = {
        getItem: async key => storage.get(key) || null,
        setItem: async (key, value) => { storage.set(key, value); },
    };
    const { loadPalettes, savePalette, deletePalette } = load('src/utils/palette-storage.js', {
        '@react-native-async-storage/async-storage': { __esModule: true, default: AsyncStorage },
    });
    const palette = { id: 'one', label: 'Navidad', threads: [{ brand: 'DMC', code: '321', hex: '#ff0000' }] };
    await savePalette(palette);
    assert.equal((await loadPalettes())[0].id, 'one');
    await deletePalette('one');
    assert.equal((await loadPalettes()).length, 0);
});
