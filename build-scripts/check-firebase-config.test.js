const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createRequire } = require('node:module');
const root = path.resolve(__dirname, '..');
const app = require('../app.json').expo;

test('Firebase collection and advertising consent default to disabled', () => {
    const options = require('../firebase.json')['react-native'];
    const schemaPath = path.join(path.dirname(require.resolve('@react-native-firebase/app/package.json')), 'firebase-schema.json');
    const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
    for (const [key, value] of Object.entries(options)) {
        assert.ok(schema.properties['react-native'].properties[key], `Unknown Firebase option: ${key}`);
        assert.equal(typeof value, 'boolean');
    }
    for (const key of [
        'analytics_auto_collection_enabled', 'analytics_default_allow_analytics_storage',
        'analytics_default_allow_ad_storage', 'analytics_default_allow_ad_user_data',
        'analytics_default_allow_ad_personalization_signals', 'google_analytics_adid_collection_enabled',
        'google_analytics_ssaid_collection_enabled', 'google_analytics_automatic_screen_reporting_enabled',
        'crashlytics_auto_collection_enabled',
    ]) assert.equal(options[key], false, key);
});

test('Firebase native packages and lockfile use the same release', () => {
    const pkg = require('../package.json');
    const lock = require('../package-lock.json');
    for (const name of ['app', 'analytics', 'crashlytics']) {
        const dependency = `@react-native-firebase/${name}`;
        assert.equal(lock.packages[''].dependencies[dependency], pkg.dependencies[dependency]);
        assert.equal(lock.packages[`node_modules/${dependency}`].version, '23.8.8');
    }
});

test('Firebase file environment variables override local config without changing other app settings', () => {
    const module = { exports: {} };
    const env = { GOOGLE_SERVICES_JSON: '/build/android.json', GOOGLE_SERVICES_PLIST: '/build/ios.plist' };
    vm.runInNewContext(fs.readFileSync(path.join(root, 'app.config.js'), 'utf8'), { module, process: { env } });
    const local = module.exports({ config: app });
    assert.equal(local.android.googleServicesFile, env.GOOGLE_SERVICES_JSON);
    assert.equal(local.ios.googleServicesFile, env.GOOGLE_SERVICES_PLIST);
    assert.equal(local.android.versionCode, app.android.versionCode);
    assert.equal(local.plugins, app.plugins);
    delete env.GOOGLE_SERVICES_JSON;
    delete env.GOOGLE_SERVICES_PLIST;
    const fallback = module.exports({ config: app });
    assert.equal(fallback.android.googleServicesFile, './google-services.json');
    assert.equal(fallback.ios.googleServicesFile, './GoogleService-Info.plist');
});

test('iOS symbol phase uses CocoaPods and remains single after repeated prebuilds', () => {
    const filename = path.join(root, 'plugins/with-crashlytics-symbols.js');
    const module = { exports: {} };
    const phases = {};
    let additions = 0;
    const project = {
        hash: { project: { objects: { PBXShellScriptBuildPhase: phases } } },
        addBuildPhase(files, type, name, target, options) {
            assert.equal(type, 'PBXShellScriptBuildPhase');
            assert.equal(target, 'app-target');
            additions++;
            phases.upload = { name: JSON.stringify(name), shellScript: JSON.stringify(options.shellScript), inputPaths: options.inputPaths };
        },
    };
    new Function('require', 'module', 'exports', fs.readFileSync(filename, 'utf8'))(name => {
        assert.equal(name, 'expo/config-plugins');
        return {
            withXcodeProject: (config, action) => action({ ...config, modResults: project }),
            IOSConfig: { Target: { findFirstNativeTarget: () => ['app-target'] } },
        };
    }, module, module.exports);
    module.exports({});
    assert.equal(additions, 1);
    assert.equal(JSON.parse(phases.upload.shellScript), '"${PODS_ROOT}/FirebaseCrashlytics/run"');
    phases.upload.shellScript = 'old SPM script';
    module.exports({});
    assert.equal(additions, 1);
    assert.equal(JSON.parse(phases.upload.shellScript), '"${PODS_ROOT}/FirebaseCrashlytics/run"');
    assert.equal(phases.upload.inputPaths.length, 5);
    // Verify the actual installed package also uses CocoaPods for symbol uploads.
    const packageRequire = createRequire(require.resolve('@react-native-firebase/crashlytics/package.json'));
    const nativeScript = fs.readFileSync(packageRequire.resolve('./ios_config.sh'), 'utf8');
    assert.ok(nativeScript.includes('${PODS_ROOT}/FirebaseCrashlytics/run'));
});
