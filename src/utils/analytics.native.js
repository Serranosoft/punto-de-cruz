import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    getAnalytics,
    logEvent,
    logScreenView,
    resetAnalyticsData,
    setAnalyticsCollectionEnabled,
    setConsent,
} from '@react-native-firebase/analytics';
import { getAnalyticsStorageValue } from './ump-consent';
import { shouldCollectAnalytics } from './analytics-consent-policy';

const PREFERENCE_KEY = 'analytics_consent';
let enabled = false;

export async function initializeAnalytics(deferToAdMob = false) {
    enabled = false;
    const analytics = getAnalytics();
    await setAnalyticsCollectionEnabled(analytics, false);
    const savedConsent = await AsyncStorage.getItem(PREFERENCE_KEY);
    const shouldEnable = !deferToAdMob && savedConsent === 'granted';
    await setConsent(analytics, {
        analytics_storage: shouldEnable,
    });
    await setAnalyticsCollectionEnabled(analytics, shouldEnable);
    enabled = shouldEnable;
    return { enabled, decided: savedConsent === 'granted' || savedConsent === 'denied' };
}

export async function syncAnalyticsFromAdMobConsent() {
    const umpValue = await getAnalyticsStorageValue();
    const savedChoice = await AsyncStorage.getItem(PREFERENCE_KEY);
    const shouldEnable = shouldCollectAnalytics(umpValue, savedChoice);
    const analytics = getAnalytics();
    if (!shouldEnable) enabled = false;
    await setConsent(analytics, { analytics_storage: shouldEnable });
    await setAnalyticsCollectionEnabled(analytics, shouldEnable);
    if (!shouldEnable) await resetAnalyticsData(analytics);
    enabled = shouldEnable;
    return { enabled, umpValue };
}

export { getAnalyticsStorageValue };

export async function updateAnalyticsConsent(allow) {
    const analytics = getAnalytics();
    if (allow) {
        // Persist the explicit choice before enabling native collection.
        await AsyncStorage.setItem(PREFERENCE_KEY, 'granted');
        await setConsent(analytics, {
            analytics_storage: true,
        });
        await setAnalyticsCollectionEnabled(analytics, true);
        enabled = true;
    } else {
        enabled = false;
        try {
            await AsyncStorage.setItem(PREFERENCE_KEY, 'denied');
        } finally {
            // Stop collection even if saving the preference fails.
            await setAnalyticsCollectionEnabled(analytics, false);
            await setConsent(analytics, {
                analytics_storage: false,
            });
            await resetAnalyticsData(analytics);
        }
    }
}

export async function trackScreen(screenName) {
    if (!enabled || !screenName) return;
    await logScreenView(getAnalytics(), {
        screen_name: screenName,
        screen_class: screenName,
    });
}

export async function trackEvent(eventName, parameters = {}) {
    if (!enabled) return;
    await logEvent(getAnalytics(), eventName, parameters);
}
