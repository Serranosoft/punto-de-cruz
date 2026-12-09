import { fonts } from "../src/utils/fonts";
import { useContext, useState } from 'react';
import { Linking, Platform, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { Stack } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { LangContext } from '../src/utils/LangContext';
import Header from '../src/components/header';
import { AnalyticsContext } from '../src/utils/AnalyticsContext';
import { CrashReportingContext } from '../src/utils/CrashReportingContext';
import { AdsContext } from '../src/utils/AdsContext';

const policy = {
    es: {
        title: 'Privacidad y datos',
        updated: 'Última actualización: 8 de diciembre de 2026',
        intro: 'Punto de Cruz no requiere una cuenta y no vende datos personales. Esta política explica qué información utiliza la aplicación y con qué finalidad.',
        sections: [
            ['Datos guardados en el dispositivo', 'Las preferencias de idioma y notificaciones, el progreso, los logros y el inventario se guardan localmente en el dispositivo. No se asocian a una cuenta remota.'],
            ['Conversión de imágenes', 'La fotografía seleccionada se utiliza en el conversor integrado. La aplicación no la publica ni la comparte con otros usuarios. Solo se accede a Fotos cuando eliges una imagen o guardas un resultado. No enviamos la imagen a Firebase Analytics ni a Crashlytics.'],
            ['Publicidad', 'La aplicación utiliza Google AdMob y su plataforma de consentimiento. Según tu región y tus decisiones, Google puede tratar identificadores del dispositivo, dirección IP, interacciones con anuncios y datos de diagnóstico. Cuando se ofrecen opciones de privacidad publicitaria, puedes revisarlas aquí.'],
            ['Servicios externos', 'Cloudinary aloja imágenes estáticas de patrones; Vercel y cdnjs sirven el código del conversor; Molly Digital aloja archivos PDF; y Google presta los servicios de publicidad, consentimiento, estadísticas de uso e informes de errores autorizados. Estos proveedores pueden recibir datos técnicos básicos, como la dirección IP, necesarios para entregar sus recursos.'],
            ['Notificaciones', 'Los recordatorios semanales son opcionales. Solo se programan después de pulsar la campana y aceptar el permiso del sistema, y se pueden desactivar desde la misma campana o desde los ajustes del dispositivo.'],
            ['Conservación y control', 'Puedes eliminar los datos locales desinstalando la aplicación. Los permisos de Fotos y notificaciones se pueden modificar en los ajustes del dispositivo.'],
        ],
        analyticsTitle: 'Estadísticas de uso',
        analyticsBody: 'Solo si lo aceptas, Firebase Analytics registra las pantallas visitadas, las categorías y revistas abiertas mediante sus identificadores públicos, el uso de búsquedas y acciones de la app. No enviamos lo que escribes, fotos, nombres de patrones ni datos de tu inventario. Puedes cambiar tu elección aquí cuando quieras.',
        analyticsBodyAndroid: 'En Android, el consentimiento de AdMob determina si Firebase Analytics registra pantallas, categorías y revistas abiertas mediante sus identificadores públicos, búsquedas y acciones. En regiones donde no se exige consentimiento puede estar activado inicialmente. No enviamos lo que escribes, fotos, nombres de patrones ni datos del inventario. Puedes desactivarlo aquí.',
        analyticsToggle: 'Permitir estadísticas de uso',
        adPrivacyOptions: 'Opciones de privacidad publicitaria',
        crashTitle: 'Informes de errores',
        crashBody: 'Si lo autorizas, Firebase Crashlytics recibe informes cuando la aplicación falla. Pueden incluir el mensaje del error, la versión de la app, el modelo y sistema del dispositivo e identificadores de instalación. No añadimos fotos ni datos del inventario a estos informes. Puedes retirar tu permiso aquí; el cambio puede requerir reiniciar la app.',
        crashToggle: 'Permitir informes de errores',
        google: 'Política de privacidad de Google',
        contact: 'Contacto: mollydigitalapps@gmail.com',
    },
    en: {
        title: 'Privacy and Data',
        updated: 'Last updated: December 8, 2026',
        intro: 'Punto de Cruz does not require an account and does not sell personal data. This policy explains what information the app uses and why.',
        sections: [
            ['Data stored on the device', 'Language and notification preferences, progress, achievements, and inventory are stored locally on the device. They are not linked to a remote account.'],
            ['Image conversion', 'The selected photo is used in the embedded converter. The app does not publish it or share it with other users. Photos access is only used when you choose an image or save a result. We do not send the image to Firebase Analytics or Crashlytics.'],
            ['Advertising', 'The app uses Google AdMob and its consent platform. Depending on your region and choices, Google may process device identifiers, IP address, ad interactions, and diagnostic data. When advertising privacy options are available, you can review them here.'],
            ['External services', 'Cloudinary hosts static pattern images; Vercel and cdnjs deliver the converter code; Molly Digital hosts PDF files; and Google provides advertising, consent, permitted usage analytics, and crash reporting services. These providers may receive basic technical data, such as the IP address, required to deliver their resources.'],
            ['Notifications', 'Weekly reminders are optional. They are only scheduled after you tap the bell and grant system permission, and can be disabled from the same bell or from device settings.'],
            ['Retention and control', 'You can remove locally stored data by uninstalling the app. Photos and notification permissions can be changed in device settings.'],
        ],
        analyticsTitle: 'Usage analytics',
        analyticsBody: 'Only if you accept, Firebase Analytics records visited screens, categories and books opened through public IDs, search use and app actions. We do not send what you type, photos, pattern names or inventory data. You can change your choice here at any time.',
        analyticsBodyAndroid: 'On Android, the AdMob consent form determines whether Firebase Analytics records screens, categories and books opened through public IDs, search use and app actions. It may start enabled in regions where consent is not required. We do not send search terms, photos, pattern names or inventory data. You can turn it off here.',
        analyticsToggle: 'Allow usage analytics',
        adPrivacyOptions: 'Advertising privacy options',
        crashTitle: 'Crash reports',
        crashBody: 'If you allow it, Firebase Crashlytics receives reports when the app crashes. They may include the error message, app version, device model and operating system, and installation identifiers. We do not add photos or inventory data to these reports. You can withdraw permission here; the change may require restarting the app.',
        crashToggle: 'Allow crash reports',
        google: 'Google Privacy Policy',
        contact: 'Contact: mollydigitalapps@gmail.com',
    },
};

export default function Privacy() {
    const { language } = useContext(LangContext);
    const { enabled, ready, setEnabled } = useContext(AnalyticsContext);
    const { enabled: crashEnabled, ready: crashReady, setEnabled: setCrashEnabled } = useContext(CrashReportingContext);
    const { privacyOptionsRequired, showPrivacyOptions } = useContext(AdsContext);
    const [savingAnalytics, setSavingAnalytics] = useState(false);
    const [savingCrash, setSavingCrash] = useState(false);
    const copy = language.locale?.startsWith('es') ? policy.es : policy.en;

    const changeAnalytics = async value => {
        setSavingAnalytics(true);
        try {
            await setEnabled(value);
        } catch (error) {
            console.warn('[analytics] consent_change_failed', error);
        } finally {
            setSavingAnalytics(false);
        }
    };

    const changeCrash = async value => {
        setSavingCrash(true);
        try {
            await setCrashEnabled(value);
        } catch (error) {
            console.warn('[crashlytics] consent_change_failed', error);
        } finally {
            setSavingCrash(false);
        }
    };

    return (
        <View style={styles.container}>
            <Stack.Screen options={{ header: () => <Header title={copy.title} /> }} />
            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.updated}>{copy.updated}</Text>
                <Text style={styles.intro}>{copy.intro}</Text>

                {copy.sections.map(([title, body]) => (
                    <View key={title} style={styles.section}>
                        <Text style={styles.sectionTitle}>{title}</Text>
                        <Text style={styles.body}>{body}</Text>
                    </View>
                ))}

                {privacyOptionsRequired && (
                    <TouchableOpacity
                        style={styles.link}
                        accessibilityRole="button"
                        onPress={() => showPrivacyOptions().catch((error) => {
                            console.warn('[ads] privacy options could not be shown', error);
                        })}
                    >
                        <Feather name="shield" size={18} color="#d35400" />
                        <Text style={styles.linkText}>{copy.adPrivacyOptions}</Text>
                    </TouchableOpacity>
                )}

                {Platform.OS !== 'web' && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>{copy.analyticsTitle}</Text>
                        <Text style={styles.body}>{Platform.OS === 'android' ? copy.analyticsBodyAndroid : copy.analyticsBody}</Text>
                        <View style={styles.analyticsRow}>
                            <Text style={[styles.body, styles.analyticsLabel]}>{copy.analyticsToggle}</Text>
                            <Switch
                                value={enabled}
                                disabled={!ready || savingAnalytics}
                                onValueChange={changeAnalytics}
                                accessibilityLabel={copy.analyticsToggle}
                            />
                        </View>
                    </View>
                )}

                {Platform.OS !== 'web' && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>{copy.crashTitle}</Text>
                        <Text style={styles.body}>{copy.crashBody}</Text>
                        <View style={styles.analyticsRow}>
                            <Text style={[styles.body, styles.analyticsLabel]}>{copy.crashToggle}</Text>
                            <Switch
                                value={crashEnabled}
                                disabled={!crashReady || savingCrash}
                                onValueChange={changeCrash}
                                accessibilityLabel={copy.crashToggle}
                            />
                        </View>
                    </View>
                )}

                <TouchableOpacity
                    style={styles.link}
                    accessibilityRole="link"
                    onPress={() => Linking.openURL('https://policies.google.com/privacy')}
                >
                    <Feather name="external-link" size={18} color="#d35400" />
                    <Text style={styles.linkText}>{copy.google}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.link}
                    accessibilityRole="link"
                    onPress={() => Linking.openURL('mailto:mollydigitalapps@gmail.com')}
                >
                    <Feather name="mail" size={18} color="#d35400" />
                    <Text style={styles.linkText}>{copy.contact}</Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    content: {
        padding: 20,
        paddingBottom: 48,
    },
    updated: {
        fontFamily: fonts.regular,
        color: '#777',
        fontSize: 12,
        marginBottom: 16,
    },
    intro: {
        fontFamily: fonts.medium,
        color: '#33251f',
        fontSize: 15,
        lineHeight: 23,
        marginBottom: 24,
    },
    section: {
        backgroundColor: '#fff',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#f0e5de',
        padding: 16,
        marginBottom: 12,
    },
    sectionTitle: {
        fontFamily: fonts.bold,
        color: '#7a2e00',
        fontSize: 16,
        marginBottom: 8,
    },
    body: {
        fontFamily: fonts.regular,
        color: '#4f443e',
        fontSize: 14,
        lineHeight: 21,
    },
    analyticsRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        marginTop: 12,
    },
    analyticsLabel: {
        flex: 1,
    },
    link: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 12,
    },
    linkText: {
        flex: 1,
        fontFamily: fonts.medium,
        color: '#d35400',
        fontSize: 14,
    },
});
