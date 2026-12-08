import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    deleteUnsentReports,
    getCrashlytics,
    setCrashlyticsCollectionEnabled,
} from '@react-native-firebase/crashlytics';

const PREFERENCE_KEY = 'crash_reporting_consent';

export async function initializeCrashReporting() {
    const crashlytics = getCrashlytics();
    await setCrashlyticsCollectionEnabled(crashlytics, false);
    const savedConsent = await AsyncStorage.getItem(PREFERENCE_KEY);
    const enabled = savedConsent === 'granted';
    if (!enabled) await deleteUnsentReports(crashlytics);
    await setCrashlyticsCollectionEnabled(crashlytics, enabled);
    return { enabled, decided: savedConsent === 'granted' || savedConsent === 'denied' };
}

export async function updateCrashReportingConsent(allow) {
    const crashlytics = getCrashlytics();
    if (!allow) {
        try {
            await AsyncStorage.setItem(PREFERENCE_KEY, 'denied');
        } finally {
            await setCrashlyticsCollectionEnabled(crashlytics, false);
            await deleteUnsentReports(crashlytics);
        }
    } else {
        await AsyncStorage.setItem(PREFERENCE_KEY, 'granted');
        await deleteUnsentReports(crashlytics);
        await setCrashlyticsCollectionEnabled(crashlytics, true);
    }
}
