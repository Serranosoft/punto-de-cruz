import { requireNativeModule } from 'expo-modules-core';

const UmpConsent = requireNativeModule('PuntoDeCruzUmpConsent');

export async function getAnalyticsStorageValue() {
    return UmpConsent.getAnalyticsStorageValue();
}
