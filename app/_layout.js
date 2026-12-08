import { Stack } from "expo-router";
import { ActivityIndicator, Alert, Image, Platform, View, StyleSheet } from "react-native";
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useCallback, useEffect, useState, useMemo, useRef } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { LangContext } from "../src/utils/LangContext";
import { I18n } from "i18n-js";
import { translations } from "../src/utils/localizations";
import { resolveLanguage } from "../src/utils/supported-languages";
import { getLocales } from "expo-localization";
import { AdsContext } from "../src/utils/AdsContext";
import AdsHandler from "../src/components/AdsHandler";
import UpdatesModal from "../src/layout/modals/updates-modal";
import { scheduleWeeklyNotification } from "../src/utils/notifications";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { userPreferences } from "../src/utils/user-preferences";
import Toast from 'react-native-toast-message';
import { AchievementsProvider } from '../src/utils/AchievementsContext';
import { AnalyticsContext } from '../src/utils/AnalyticsContext';
import AnalyticsScreenTracker from '../src/components/AnalyticsScreenTracker';
import { getAnalyticsStorageValue, initializeAnalytics, syncAnalyticsFromAdMobConsent, updateAnalyticsConsent } from '../src/utils/analytics';
import { CrashReportingContext } from '../src/utils/CrashReportingContext';
import { initializeCrashReporting, updateCrashReportingConsent } from '../src/utils/crash-reporting';

export default function Layout() {

    // Idioma
    const [langRdy, setLangRdy] = useState(false);
    const [language, setLanguage] = useState(() => resolveLanguage(null, getLocales()));

    const i18n = useMemo(() => {
        const instance = new I18n(translations);
        instance.enableFallback = true;
        instance.defaultLocale = "es";
        instance.locale = language;
        return instance;
    }, [language]);

    // Gestión de anuncios
    const [adsLoaded, setAdsLoaded] = useState(false);
    const [adRequestOptions, setAdRequestOptions] = useState(null);
    const [adTrigger, setAdTrigger] = useState(0);
    const [privacyOptionsRequired, setPrivacyOptionsRequired] = useState(false);
    const [adsBootstrapComplete, setAdsBootstrapComplete] = useState(false);
    const adsHandlerRef = useRef(null);
    const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
    const [analyticsReady, setAnalyticsReady] = useState(false);
    const [analyticsDecided, setAnalyticsDecided] = useState(true);
    const [analyticsPromptDone, setAnalyticsPromptDone] = useState(false);
    const analyticsInitializationRef = useRef(Promise.resolve());
    const [crashReportingEnabled, setCrashReportingEnabled] = useState(false);
    const [crashReportingReady, setCrashReportingReady] = useState(false);
    const [crashReportingDecided, setCrashReportingDecided] = useState(true);

    useEffect(() => {
        let mounted = true;
        const initialization = initializeAnalytics(Platform.OS === 'android');
        analyticsInitializationRef.current = initialization;
        initialization
            .then(({ enabled, decided }) => {
                if (mounted) {
                    setAnalyticsEnabled(enabled);
                    if (Platform.OS === 'ios') {
                        setAnalyticsDecided(decided);
                        setAnalyticsPromptDone(decided);
                    }
                }
            })
            .catch(error => {
                console.warn('[analytics] initialization_failed', error);
                if (mounted && Platform.OS === 'ios') setAnalyticsPromptDone(true);
            })
            .finally(() => { if (mounted) setAnalyticsReady(true); });
        return () => { mounted = false; };
    }, []);

    const changeAnalyticsConsent = useCallback(async allow => {
        if (allow && Platform.OS === 'android') {
            let umpValue = await getAnalyticsStorageValue();
            if (umpValue === '2') {
                await adsHandlerRef.current?.showPrivacyOptionsForm();
                umpValue = await getAnalyticsStorageValue();
            }
            if (umpValue !== '1' && umpValue !== '3') return;
        }
        await updateAnalyticsConsent(allow);
        setAnalyticsEnabled(allow);
        if (Platform.OS === 'ios') setAnalyticsDecided(true);
    }, []);

    const syncAdMobAnalyticsConsent = useCallback(async () => {
        if (Platform.OS !== 'android') return;
        await analyticsInitializationRef.current;
        const { enabled } = await syncAnalyticsFromAdMobConsent();
        setAnalyticsEnabled(enabled);
    }, []);

    useEffect(() => {
        let mounted = true;
        initializeCrashReporting()
            .then(({ enabled, decided }) => {
                if (mounted) {
                    setCrashReportingEnabled(enabled);
                    if (Platform.OS === 'ios') setCrashReportingDecided(decided);
                }
            })
            .catch(error => console.warn('[crashlytics] initialization_failed', error))
            .finally(() => { if (mounted) setCrashReportingReady(true); });
        return () => { mounted = false; };
    }, []);

    const changeCrashReportingConsent = useCallback(async allow => {
        await updateCrashReportingConsent(allow);
        setCrashReportingEnabled(allow);
        if (Platform.OS === 'ios') setCrashReportingDecided(true);
    }, []);

    useEffect(() => {
        if (Platform.OS !== 'ios' || !analyticsReady || analyticsDecided || !langRdy || !adsBootstrapComplete) return;
        setAnalyticsDecided(true);
        const spanish = language.startsWith('es');
        Alert.alert(
            spanish ? 'Estadísticas de uso' : 'Usage analytics',
            spanish
                ? '¿Permites que Firebase Analytics registre las pantallas que visitas, el uso de búsquedas, la cantidad de resultados y las acciones principales de la app para mejorarla? No enviamos lo que escribes, fotos ni datos de tu inventario. Puedes cambiar tu elección en Ajustes.'
                : 'Allow Firebase Analytics to record visited screens, search use, result counts and main app actions to help improve the app? We do not send what you type, photos or inventory data. You can change your choice in Settings.',
            [
                { text: spanish ? 'Rechazar' : 'Decline', onPress: () => changeAnalyticsConsent(false).catch(error => console.warn('[analytics] consent_change_failed', error)).finally(() => setAnalyticsPromptDone(true)) },
                { text: spanish ? 'Aceptar' : 'Accept', onPress: () => changeAnalyticsConsent(true).catch(error => console.warn('[analytics] consent_change_failed', error)).finally(() => setAnalyticsPromptDone(true)) },
            ],
            { cancelable: false }
        );
    }, [analyticsReady, analyticsDecided, langRdy, adsBootstrapComplete, language, changeAnalyticsConsent]);

    useEffect(() => {
        if (Platform.OS !== 'ios' || !crashReportingReady || crashReportingDecided || !analyticsPromptDone || !langRdy || !adsBootstrapComplete) return;
        setCrashReportingDecided(true);
        const spanish = language.startsWith('es');
        Alert.alert(
            spanish ? 'Informes de errores' : 'Crash reports',
            spanish
                ? '¿Nos permites recibir informes cuando la app falle? Incluyen el error y datos técnicos del dispositivo para poder solucionarlo. Puedes cambiarlo después en Privacidad.'
                : 'May we receive reports when the app crashes? They include the error and technical device data so we can fix it. You can change this later in Privacy.',
            [
                { text: spanish ? 'Ahora no' : 'Not now', onPress: () => changeCrashReportingConsent(false).catch(error => console.warn('[crashlytics] consent_change_failed', error)) },
                { text: spanish ? 'Permitir' : 'Allow', onPress: () => changeCrashReportingConsent(true).catch(error => console.warn('[crashlytics] consent_change_failed', error)) },
            ],
            { cancelable: false }
        );
    }, [crashReportingReady, crashReportingDecided, analyticsPromptDone, langRdy, adsBootstrapComplete, language, changeCrashReportingConsent]);

    const analyticsContextValue = useMemo(() => ({
        enabled: analyticsEnabled,
        ready: analyticsReady,
        setEnabled: changeAnalyticsConsent,
    }), [analyticsEnabled, analyticsReady, changeAnalyticsConsent]);

    const crashReportingContextValue = useMemo(() => ({
        enabled: crashReportingEnabled,
        ready: crashReportingReady,
        setEnabled: changeCrashReportingConsent,
    }), [crashReportingEnabled, crashReportingReady, changeCrashReportingConsent]);

    useEffect(() => {
        getUserPreferences().catch(e => console.error('getUserPreferences error:', e));
    }, [])

    // Al terminar de configurar el idioma se lanza notificación
    useEffect(() => {
        if (langRdy) {
            scheduleWeeklyNotification(i18n);
        }
    }, [language, langRdy])

    // Gestión de anuncios
    useEffect(() => {
        if (!adsLoaded) {
            return;
        }

        if (adTrigger >= 3) {
            adsHandlerRef.current?.loadIntersitialAd();
        }

        if (adTrigger >= 5) {
            const wasShown = adsHandlerRef.current?.showIntersitialAd();
            if (wasShown) {
                setAdTrigger(0);
            }
        }
    }, [adTrigger, adsLoaded])

    async function getUserPreferences() {
        try {
            const savedLanguage = await AsyncStorage.getItem(userPreferences.LANGUAGE);
            setLanguage(resolveLanguage(savedLanguage, getLocales()));
        } finally {
            setLangRdy(true);
        }
    }

    const showPrivacyOptions = useCallback(async () => {
        return adsHandlerRef.current?.showPrivacyOptionsForm();
    }, []);

    const setShowOpenAd = useCallback((shouldShow) => {
        adsHandlerRef.current?.setShowOpenAd(shouldShow);
    }, []);

    const onRewardedAdOpened = useCallback(() => {
        adsHandlerRef.current?.onRewardedAdOpened();
    }, []);

    const onRewardedAdClosed = useCallback(() => {
        adsHandlerRef.current?.onRewardedAdClosed();
    }, []);

    const completeAdsBootstrap = useCallback(() => {
        setAdsBootstrapComplete(true);
    }, []);

    const adsCanRender = adsLoaded && adsBootstrapComplete;

    const adsContextValue = useMemo(() => ({
        setAdTrigger,
        adsLoaded: adsCanRender,
        adRequestOptions,
        privacyOptionsRequired,
        showPrivacyOptions,
        setShowOpenAd,
        onRewardedAdOpened,
        onRewardedAdClosed,
    }), [adRequestOptions, adsCanRender, onRewardedAdClosed, onRewardedAdOpened, privacyOptionsRequired, setShowOpenAd, showPrivacyOptions]);

    return (
        <SafeAreaProvider>
            <View style={styles.container}>
                <AdsContext.Provider value={adsContextValue}>
                    <LangContext.Provider value={{ setLanguage: setLanguage, language: i18n }}>
                        <AnalyticsContext.Provider value={analyticsContextValue}>
                            <CrashReportingContext.Provider value={crashReportingContextValue}>
                                <AchievementsProvider>
                                    {analyticsReady && (
                                        <AdsHandler
                                            ref={adsHandlerRef}
                                            adRequestOptions={adRequestOptions}
                                            setAdRequestOptions={setAdRequestOptions}
                                            setAdsLoaded={setAdsLoaded}
                                            setPrivacyOptionsRequired={setPrivacyOptionsRequired}
                                            onColdStartComplete={completeAdsBootstrap}
                                            onConsentResolved={syncAdMobAnalyticsConsent}
                                        />
                                    )}
                                    <GestureHandlerRootView style={styles.wrapper}>
                                        <AnalyticsScreenTracker />
                                        <Stack>
                                            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                                        </Stack>
                                        <StatusBar style="dark" />
                                    </GestureHandlerRootView>
                                    <UpdatesModal />
                                </AchievementsProvider>
                            </CrashReportingContext.Provider>
                        </AnalyticsContext.Provider>
                    </LangContext.Provider>
                </AdsContext.Provider>
                <Toast />
                {!adsBootstrapComplete && (
                    <View style={styles.adsLoadingOverlay} accessibilityLabel="Cargando aplicación">
                        <Image
                            source={require("../assets/splash-punto-de-cruz.png")}
                            style={styles.adsLoadingImage}
                            resizeMode="contain"
                        />
                        <ActivityIndicator size="large" color="#d35400" />
                    </View>
                )}
            </View >
        </SafeAreaProvider>
    )
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        position: "relative",
        justifyContent: "center",
    },
    wrapper: {
        flex: 1,
        width: "100%",
        alignSelf: "center",
        justifyContent: "center",
    },
    adsLoadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        zIndex: 1000,
        elevation: 1000,
        alignItems: "center",
        justifyContent: "center",
        gap: 20,
        backgroundColor: "#F7F0EC",
    },
    adsLoadingImage: {
        width: "72%",
        height: 220,
    },
})
