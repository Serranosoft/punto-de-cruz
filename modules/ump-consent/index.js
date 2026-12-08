import { requireNativeModule } from 'expo-modules-core';

export async function getAnalyticsStorageValue() {
    try {
        return await requireNativeModule('PuntoDeCruzUmpConsent').getAnalyticsStorageValue();
    } catch (error) {
        // An older development client does not include this native module.
        // Keep Analytics disabled until the Android app is rebuilt.
        console.warn('[analytics] ump_consent_unavailable', error);
        return null;
    }
}
