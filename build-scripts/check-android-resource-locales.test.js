const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const source = fs.readFileSync(path.resolve(__dirname, '../plugins/with-android-resource-locales.js'), 'utf8');
const pluginModule = { exports: {} };
new Function('require', 'module', 'exports', source)(name => {
    assert.equal(name, '@expo/config-plugins');
    return { withAppBuildGradle: (config, action) => action(config) };
}, pluginModule, pluginModule.exports);

function normalize(contents) {
    return pluginModule.exports({ modResults: { language: 'groovy', contents } }).modResults.contents;
}

test('normalizes every locale block after an incremental prebuild', () => {
    const gradle = 'versionCode 20\nresourceConfigurations += ["es", "b+zh+TW"]\nresourceConfigurations += ["en", "zh-TW", "pt-BR"]\n';
    const normalized = normalize(gradle);
    assert.equal(normalized, 'versionCode 20\nresourceConfigurations += ["es", "b+zh+TW"]\nresourceConfigurations += ["en", "b+zh+TW", "b+pt+BR"]\n');
    assert.equal(normalize(normalized), normalized);
});

test('reports a missing generated locale block instead of silently continuing', () => {
    assert.throws(() => normalize('android { defaultConfig { versionCode 20 } }'), /Unable to find the resourceConfigurations/);
});
