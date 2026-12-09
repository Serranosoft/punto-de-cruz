const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const babel = require('@babel/core');

const root = path.resolve(__dirname, '..');
const data = require('../src/data/thread-conversions.json');
const brandColors = require('../src/data/thread-brand-colors.json');
const storage = new Map();
const AsyncStorage = {
    multiGet: async keys => keys.map(key => [key, storage.get(key) || null]),
    setItem: async (key, value) => { storage.set(key, value); },
};
const modules = {};

function load(file, dependencies) {
    const source = fs.readFileSync(path.join(root, file), 'utf8');
    const compiled = babel.transformSync(source, { presets: ['babel-preset-expo'], filename: file }).code;
    const module = { exports: {} };
    vm.runInNewContext(compiled, {
        module, exports: module.exports,
        require: name => dependencies[name] || require(name),
        console,
    }, { filename: file });
    return module.exports;
}

modules.catalog = load('src/utils/thread-catalog.js', {
    '../data/thread-conversions.json': data,
    '../data/thread-brand-colors.json': brandColors,
});
modules.stash = load('src/utils/thread-stash.js', {
    '@react-native-async-storage/async-storage': { __esModule: true, default: AsyncStorage },
    './thread-catalog': modules.catalog,
});

test('known chart pairs and reverse lookup stay linked', () => {
    const { convertThread, getThread } = modules.catalog;
    assert.equal(convertThread('DMC', '310', 'Anchor').results[0].code, '403');
    assert.equal(convertThread('Anchor', '403', 'DMC').results[0].code, '310');
    assert.equal(convertThread('DMC', 'B5200', 'Anchor').results[0].code, '1');
    assert.equal(convertThread('DMC', 'B5200', 'Madeira').results[0].code, '2401');
    assert.equal(convertThread('DMC', 'B5200', 'Cosmo').results[0].code, '2500');
    assert.equal(getThread('DMC', 'white')[0].row.dmc, 'BLANC');
    assert.equal(convertThread('DMC', '310', 'Cosmo').results[0].type, 'similar');
    assert.equal(convertThread('DMC', '310', 'Cosmo').results[0].hex, brandColors.Cosmo['600']);
    assert.equal(convertThread('DMC', '321', 'Madeira').results[0].hex, brandColors.Madeira['0510']);
    assert.equal(convertThread('DMC', '336', 'Cosmo').results[0].caution, true);
});

test('unlisted pairs are labeled as visual alternatives', () => {
    const conversion = modules.catalog.convertThread('DMC', '5', 'Cosmo');
    assert.equal(conversion.found, true);
    assert.equal(conversion.results.length, 0);
    assert.ok(conversion.alternatives.length > 0);
    assert.ok(conversion.alternatives.every(item => item.type === 'visual'));
    assert.equal(modules.catalog.convertThread('DMC', '999999', 'Anchor').found, false);
    const chartCodes = new Set(data.flatMap(row => row.cosmo.map(item => item.code)));
    const unchartedCosmo = Object.keys(brandColors.Cosmo).find(code => !chartCodes.has(code));
    assert.ok(unchartedCosmo);
    const cosmoConversion = modules.catalog.convertThread('Cosmo', unchartedCosmo, 'DMC');
    assert.equal(cosmoConversion.found, true);
    assert.equal(cosmoConversion.results.length, 0);
    assert.ok(cosmoConversion.alternatives.length > 0);
});

test('legacy DMC stash survives migration and brand-specific saves', async () => {
    storage.clear();
    storage.set('stash_inventory', JSON.stringify({ '310': 2, white: 1 }));
    storage.set('stash_shopping', JSON.stringify({ '321': true }));
    const { loadThreadStash, changeThreadQuantity, toggleThreadShopping } = modules.stash;
    let state = await loadThreadStash();
    assert.equal(state.inventory['DMC:310'], 2);
    assert.equal(state.inventory['DMC:BLANC'], 1);
    assert.equal(state.shopping['DMC:321'], true);
    state = await changeThreadQuantity('Anchor', '403', 1);
    assert.equal(state.inventory['DMC:310'], 2);
    assert.equal(state.inventory['Anchor:403'], 1);
    state = await toggleThreadShopping('Cosmo', '600');
    assert.equal(state.shopping['Cosmo:600'], true);
    state = await toggleThreadShopping('Cosmo', '600');
    assert.equal(state.shopping['Cosmo:600'], undefined);
    assert.equal(JSON.parse(storage.get('stash_inventory'))['DMC:310'], 2);
});
