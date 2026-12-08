import { Platform, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { layout, padding, ui } from "../src/utils/styles";
import { useContext, useState } from "react";
import LangList from "../src/components/lang-list";
import { LangContext } from "../src/utils/LangContext";
import { Stack } from "expo-router";
import Header from "../src/components/header";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AdsContext } from "../src/utils/AdsContext";
import Button from "../src/components/button";
import { AnalyticsContext } from '../src/utils/AnalyticsContext';

export default function Settings() {

    const { language } = useContext(LangContext);
    const { privacyOptionsRequired, showPrivacyOptions } = useContext(AdsContext);
    const { enabled: analyticsEnabled, ready: analyticsReady, setEnabled: setAnalyticsEnabled } = useContext(AnalyticsContext);
    const [savingAnalytics, setSavingAnalytics] = useState(false);
    const spanish = language.locale?.startsWith('es');
    const insets = useSafeAreaInsets();

    return (
        <View style={[layout.flex, padding.bigHorizontal, { paddingTop: 0, backgroundColor: "#fff" }]}>
            <Stack.Screen options={{ header: () => <Header title={language.t("_settingsTitle")} /> }} />
            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) }}
            >
                <View style={styles.box}>
                    <Text style={[ui.h4, ui.black]}>{language.t("_settingsApp")}</Text>
                    <Text style={[ui.text, ui.black]}>{language.t("_settingsLang")}</Text>
                    <LangList />
                </View>
                {Platform.OS !== 'web' && (
                    <View style={styles.privacyBox}>
                        <Text style={[ui.h4, ui.black]}>{spanish ? 'Estadísticas de uso' : 'Usage analytics'}</Text>
                        <Text style={[ui.text, ui.black]}>{spanish
                            ? (Platform.OS === 'android'
                                ? 'En Android usamos la decisión de estadísticas del formulario de AdMob. Fuera de las regiones donde se exige consentimiento, las estadísticas pueden estar activadas inicialmente. Puedes desactivarlas aquí cuando quieras. No enviamos términos de búsqueda, fotos ni datos de tu inventario.'
                                : 'Con tu permiso, medimos pantallas, búsquedas y acciones de la app sin enviar lo que escribes, fotos ni datos de tu inventario. Puedes cambiar tu elección cuando quieras.')
                            : (Platform.OS === 'android'
                                ? 'On Android, the AdMob form controls analytics consent. Outside regions that require consent, analytics may start enabled. You can turn it off here at any time. We do not send search terms, photos or inventory data.'
                                : 'With your permission, we measure screens, searches and app actions without sending what you type, photos or inventory data. You can change your choice at any time.')}</Text>
                        <View style={styles.row}>
                            <Text style={[ui.text, ui.black]}>{spanish ? 'Permitir estadísticas de uso' : 'Allow usage analytics'}</Text>
                            <Switch
                                value={analyticsEnabled}
                                disabled={!analyticsReady || savingAnalytics}
                                accessibilityLabel={spanish ? 'Permitir estadísticas de uso' : 'Allow usage analytics'}
                                onValueChange={async value => {
                                    setSavingAnalytics(true);
                                    try { await setAnalyticsEnabled(value); }
                                    catch (error) { console.warn('[analytics] preference_change_failed', error); }
                                    finally { setSavingAnalytics(false); }
                                }}
                            />
                        </View>
                    </View>
                )}
                {privacyOptionsRequired && (
                    <View style={styles.privacyBox}>
                        <Text style={[ui.h4, ui.black]}>{language.t("_settingsPrivacy")}</Text>
                        <Button
                            text={language.t("_settingsPrivacy")}
                            onClick={() => showPrivacyOptions().catch((error) => {
                                console.warn("[ads] privacy options could not be shown", error);
                            })}
                        />
                    </View>
                )}
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({

    row: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginVertical: 8,
        paddingBottom: 16,
        borderBottomWidth: 2,
        borderBottomColor: "#f0f0f0"
    },

    column: {
        alignItems: "flex-start",
        marginVertical: 8,
    },

    switch: {
        transform: [{ scale: 1.3 }]
    },

    box: {
        gap: 12,
        backgroundColor: "#ff9a5b",
        paddingVertical: 16,
        paddingHorizontal: 24,
        borderRadius: 8,
        marginVertical: 16
    },

    privacyBox: {
        gap: 12,
        paddingVertical: 16,
        paddingHorizontal: 24,
        borderRadius: 8,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: "#e5e5e5",
        backgroundColor: "#fff",
    },

    typoItem: {
        width: 120,
        position: "relative",
        height: 80,
        backgroundColor: "#fff",
        elevation: 5,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 8,
        marginRight: 8
    },

    typoImg: {
        width: "90%",
        height: "90%",
        resizeMode: "contain",
    },

    typoSelected: {
        borderWidth: 3,
        // borderColor: colors.dark
    },

    btn: {
        width: "100%",
        borderRadius: 100,
        borderWidth: 2,
        // borderColor: colors.dark,
        padding: 8,
    }
})
