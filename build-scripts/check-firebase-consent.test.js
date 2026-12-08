const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { transformSync } = require('@babel/core');

function loadService(service, consent = null) {
    const calls = [];
    const state = { consent, umpValue: null, failRead: false, failWrite: false, failEnable: false };
    const instance = {};
    const storage = {
        async getItem(key) {
            calls.push(['read', key]);
            if (state.failRead) throw new Error('Storage unavailable');
            return state.consent;
        },
        async setItem(key, value) {
            calls.push(['write', key, value]);
            if (state.failWrite) throw new Error('Storage unavailable');
            state.consent = value;
        },
    };
    const collect = async (sdk, enabled) => {
        assert.equal(sdk, instance);
        calls.push(['collect', enabled]);
        if (enabled && state.failEnable) throw new Error('SDK unavailable');
    };
    const sdk = {
        getAnalytics: () => instance,
        getCrashlytics: () => instance,
        setAnalyticsCollectionEnabled: collect,
        setCrashlyticsCollectionEnabled: collect,
        async setConsent(_, value) { calls.push(['consent', value]); },
        async resetAnalyticsData() { calls.push(['reset']); },
        async deleteUnsentReports() { calls.push(['delete']); },
        async logEvent(_, name, parameters) { calls.push(['event', name, parameters]); },
        async logScreenView(_, parameters) { calls.push(['screen', parameters]); },
    };
    const filename = path.resolve(__dirname, `../src/utils/${service}.native.js`);
    const { code } = transformSync(fs.readFileSync(filename, 'utf8'), {
        filename, configFile: false, babelrc: false,
        plugins: ['@babel/plugin-transform-modules-commonjs'],
    });
    const module = { exports: {} };
    new Function('require', 'module', 'exports', code)(name => {
        if (name === '@react-native-async-storage/async-storage') return storage;
        if (name === `@react-native-firebase/${service === 'analytics' ? service : 'crashlytics'}`) return sdk;
        if (name === './ump-consent') return {
            getAnalyticsStorageValue: async () => state.umpValue,
        };
        if (name === './analytics-consent-policy') {
            const policyFilename = path.resolve(__dirname, '../src/utils/analytics-consent-policy.js');
            const { code: policyCode } = transformSync(fs.readFileSync(policyFilename, 'utf8'), {
                filename: policyFilename, configFile: false, babelrc: false,
                plugins: ['@babel/plugin-transform-modules-commonjs'],
            });
            const policyModule = { exports: {} };
            new Function('module', 'exports', policyCode)(policyModule, policyModule.exports);
            return policyModule.exports;
        }
        throw new Error(`Unexpected dependency: ${name}`);
    }, module, module.exports);
    return { api: module.exports, calls, state };
}

const services = [
    ['analytics', 'initializeAnalytics', 'updateAnalyticsConsent', 'analytics_consent'],
    ['crash-reporting', 'initializeCrashReporting', 'updateCrashReportingConsent', 'crash_reporting_consent'],
];

for (const [service, initialize, update, key] of services) {
    for (const consent of [null, 'denied', 'unknown', 'granted']) {
        test(`${service}: startup respects saved consent ${consent}`, async () => {
            const { api, calls } = loadService(service, consent);
            const result = await api[initialize]();
            assert.deepEqual(result, {
                enabled: consent === 'granted',
                decided: consent === 'granted' || consent === 'denied',
            });
            assert.deepEqual(calls[0], ['collect', false]);
            assert.equal(calls.some(call => call[0] === 'collect' && call[1]), consent === 'granted');
            if (service === 'crash-reporting') {
                assert.equal(calls.some(call => call[0] === 'delete'), consent !== 'granted');
            }
        });
    }

    test(`${service}: acceptance is persisted before enabling collection`, async () => {
        const { api, calls, state } = loadService(service);
        await api[update](true);
        assert.equal(state.consent, 'granted');
        const writeIndex = calls.findIndex(call => call[0] === 'write');
        const enableIndex = calls.findIndex(call => call[0] === 'collect' && call[1]);
        assert.ok(writeIndex >= 0 && enableIndex > writeIndex);
        assert.deepEqual(calls[writeIndex], ['write', key, 'granted']);
    });

    test(`${service}: a storage failure cannot enable collection`, async () => {
        const { api, calls, state } = loadService(service);
        state.failWrite = true;
        await assert.rejects(api[update](true), /Storage unavailable/);
        assert.equal(calls.some(call => call[0] === 'collect' && call[1]), false);
    });

    test(`${service}: revocation stops collection even if storage fails`, async () => {
        const { api, calls, state } = loadService(service, 'granted');
        await api[initialize]();
        calls.length = 0;
        state.failWrite = true;
        await assert.rejects(api[update](false), /Storage unavailable/);
        assert.ok(calls.some(call => call[0] === 'collect' && call[1] === false));
        assert.ok(calls.some(call => call[0] === (service === 'analytics' ? 'reset' : 'delete')));
    });

    test(`${service}: read failure leaves collection disabled`, async () => {
        const { api, calls, state } = loadService(service, 'granted');
        state.failRead = true;
        await assert.rejects(api[initialize](), /Storage unavailable/);
        assert.deepEqual(calls[0], ['collect', false]);
        assert.equal(calls.some(call => call[0] === 'collect' && call[1]), false);
    });
}

test('Analytics sends no events before acceptance or after revocation', async () => {
    const { api, calls } = loadService('analytics');
    await api.initializeAnalytics();
    await api.trackEvent('book_open');
    await api.trackScreen('inicio');
    assert.equal(calls.some(call => ['event', 'screen'].includes(call[0])), false);
    await api.updateAnalyticsConsent(true);
    await api.trackScreen('inicio');
    await api.trackEvent('search_used', { screen: 'explorar', result_count: 3 });
    assert.ok(calls.some(call => call[0] === 'screen' && call[1].screen_name === 'inicio'));
    assert.ok(calls.some(call => call[0] === 'event' && call[1] === 'search_used'));
    await api.updateAnalyticsConsent(false);
    calls.length = 0;
    await api.trackEvent('book_open');
    await api.trackScreen('perfil');
    assert.deepEqual(calls, []);
});

test('Analytics leaves advertising consent to AdMob', async () => {
    const { api, calls } = loadService('analytics', 'granted');
    await api.initializeAnalytics();
    await api.updateAnalyticsConsent(false);
    await api.updateAnalyticsConsent(true);
    for (const [, consent] of calls.filter(call => call[0] === 'consent')) {
        assert.deepEqual(Object.keys(consent), ['analytics_storage']);
    }
});

for (const [umpValue, shouldEnable] of [
    ['1', true], ['2', false], ['3', true], ['0', false], ['4', false], [null, false],
]) {
    test(`Analytics follows AdMob analytics_storage ${umpValue}`, async () => {
        const { api, calls, state } = loadService('analytics');
        state.umpValue = umpValue;
        await api.initializeAnalytics(true);
        const result = await api.syncAnalyticsFromAdMobConsent();
        assert.equal(result.enabled, shouldEnable);
        assert.equal(calls.some(call => call[0] === 'collect' && call[1]), shouldEnable);
    });
}

test('AdMob refusal overrides a previous Analytics acceptance', async () => {
    const { api, state } = loadService('analytics', 'granted');
    state.umpValue = '2';
    await api.initializeAnalytics(true);
    const result = await api.syncAnalyticsFromAdMobConsent();
    assert.equal(result.enabled, false);
});

test('A previous Analytics acceptance does not bypass an unavailable AdMob decision', async () => {
    const { api, state } = loadService('analytics', 'granted');
    state.umpValue = null;
    await api.initializeAnalytics(true);
    const result = await api.syncAnalyticsFromAdMobConsent();
    assert.equal(result.enabled, false);
});

test('An explicit Analytics opt-out persists when AdMob permits analytics', async () => {
    const { api, state } = loadService('analytics', 'denied');
    state.umpValue = '1';
    await api.initializeAnalytics(true);
    const result = await api.syncAnalyticsFromAdMobConsent();
    assert.equal(result.enabled, false);
});

test('Analytics cannot log events when native initialization fails', async () => {
    const { api, calls, state } = loadService('analytics', 'granted');
    state.failEnable = true;
    await assert.rejects(api.initializeAnalytics(), /SDK unavailable/);
    await api.trackEvent('book_open');
    assert.equal(calls.some(call => call[0] === 'event'), false);
});
