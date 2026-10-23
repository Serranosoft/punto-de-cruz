const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { transformSync } = require('@babel/core');

const messages = { PERMISSION_DENIED: 'denied', ALBUM_NAME: 'Punto de Cruz', SUCCESS: 'saved' };
const imageUri = 'file:///cache/pattern.jpg';

function loadMedia(os, version, permission = 'granted', failSave = false) {
    const calls = { permissions: [], albums: [], saved: [], notifications: [] };
    const filename = path.resolve(__dirname, '../src/utils/media.js');
    const { code } = transformSync(fs.readFileSync(filename, 'utf8'), {
        filename, configFile: false, babelrc: false,
        plugins: ['@babel/plugin-transform-modules-commonjs'],
    });
    const notify = message => calls.notifications.push(message);
    const mocks = {
        'react-native': {
            Platform: { OS: os, Version: version },
            Alert: { alert: notify },
            ToastAndroid: { showWithGravityAndOffset: notify, LONG: 1, BOTTOM: 2 },
        },
        'expo-media-library': {
            requestPermissionsAsync: async (...args) => {
                calls.permissions.push(args);
                return { status: permission };
            },
            createAlbumAsync: async (...args) => {
                calls.albums.push(args);
                if (failSave) throw new Error('Cannot save image');
            },
            saveToLibraryAsync: async uri => calls.saved.push(uri),
        },
        'expo-print': {}, 'expo-file-system': {}, 'expo-sharing': {},
    };
    const module = { exports: {} };
    new Function('require', 'module', 'exports', 'console', code)(name => {
        if (!Object.hasOwn(mocks, name)) throw new Error(`Unexpected dependency: ${name}`);
        return mocks[name];
    }, module, module.exports, { warn() {} });
    return { ...module.exports, calls };
}

for (const version of [33, 36]) {
    test(`Android ${version} saves the local image without requesting gallery access`, async () => {
        const media = loadMedia('android', version);
        await media.requestPermissions(imageUri, messages);
        assert.deepEqual(media.calls.permissions, []);
        assert.deepEqual(media.calls.albums, [[messages.ALBUM_NAME, undefined, false, imageUri]]);
        assert.deepEqual(media.calls.notifications, ['saved']);
    });
}

for (const version of [24, 32]) {
    test(`Android ${version} requests only legacy write access`, async () => {
        const media = loadMedia('android', version);
        await media.requestPermissions(imageUri, messages);
        assert.deepEqual(media.calls.permissions, [[true, []]]);
        assert.equal(media.calls.albums.length, 1);
        assert.deepEqual(media.calls.notifications, ['saved']);
    });
}

test('iOS retains add-only access and saves without querying albums', async () => {
    const media = loadMedia('ios', '18.0');
    await media.requestPermissions(imageUri, messages);
    assert.deepEqual(media.calls.permissions, [[true, []]]);
    assert.deepEqual(media.calls.saved, [imageUri]);
    assert.deepEqual(media.calls.albums, []);
    assert.deepEqual(media.calls.notifications, ['saved']);
});

test('denied write permission does not attempt to save', async () => {
    const media = loadMedia('android', 28, 'denied');
    await media.requestPermissions(imageUri, messages);
    assert.deepEqual(media.calls.albums, []);
    assert.deepEqual(media.calls.notifications, ['denied']);
});

test('a save failure does not report success or request broader access', async () => {
    const media = loadMedia('android', 36, 'granted', true);
    await media.requestPermissions(imageUri, messages);
    assert.deepEqual(media.calls.permissions, []);
    assert.deepEqual(media.calls.notifications, ['denied']);
});
