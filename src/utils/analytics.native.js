import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    getAnalytics,
    logEvent,
    logScreenView,
    resetAnalyticsData,
    setAnalyticsCollectionEnabled,
    setConsent,
} from '@react-native-firebase/analytics';

const PREFERENCE_KEY = 'analytics_consent';
let enabled = false;

export async function initializeAnalytics() {
    enabled = false;
    const analytics = getAnalytics();
    await setAnalyticsCollectionEnabled(analytics, false);
    const savedConsent = await AsyncStorage.getItem(PREFERENCE_KEY);
    const shouldEnable = savedConsent === 'granted';
    await setConsent(analytics, {
        analytics_storage: shouldEnable,
        ad_storage: false,
        ad_user_data: false,
        ad_personalization: false,
    });
    await setAnalyticsCollectionEnabled(analytics, shouldEnable);
    enabled = shouldEnable;
    return { enabled, decided: savedConsent === 'granted' || savedConsent === 'denied' };
}

export async function updateAnalyticsConsent(allow) {
    const analytics = getAnalytics();
    if (allow) {
        // Persist the explicit choice before enabling native collection.
        await AsyncStorage.setItem(PREFERENCE_KEY, 'granted');
        await setConsent(analytics, {
            analytics_storage: true,
            ad_storage: false,
            ad_user_data: false,
            ad_personalization: false,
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
                ad_storage: false,
                ad_user_data: false,
                ad_personalization: false,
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
