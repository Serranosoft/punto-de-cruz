import { useContext, useEffect, useState } from 'react';
import { Modal, View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { LangContext } from '../../utils/LangContext';
import { APP, userPreferences } from '../../utils/user-preferences';
import { fonts } from '../../utils/fonts';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const NEWS = {
    es: [
        { id: 'designs', icon: 'snow-outline', text: '¡Nuevos diseños de Navidad!', color: '#a63238', background: '#fff0ed' },
        { id: 'tools', icon: 'build-outline', text: 'Más de 4 nuevas herramientas', color: '#276347', background: '#edf7ef' },
        { id: 'magazines', icon: 'book-outline', text: '¡Nuevas revistas!', color: '#9a722d', background: '#fff5df' },
    ],
    en: [
        { id: 'designs', icon: 'snow-outline', text: 'New Christmas designs!', color: '#a63238', background: '#fff0ed' },
        { id: 'tools', icon: 'build-outline', text: 'More than 4 new tools', color: '#276347', background: '#edf7ef' },
        { id: 'magazines', icon: 'book-outline', text: 'New magazines!', color: '#9a722d', background: '#fff5df' },
    ],
};

export default function UpdatesModal() {
    const [visible, setVisible] = useState(false);
    const { language } = useContext(LangContext);
    const insets = useSafeAreaInsets();

    const updates = NEWS[language.locale?.startsWith('es') ? 'es' : 'en'];

    useEffect(() => {
        const checkIfSeen = async () => {
            try {
                const version = await AsyncStorage.getItem(userPreferences.CHANGELOG_VERSION);
                if (version !== APP.changelogVersion) {
                    setVisible(true);
                }
            } catch (e) {
                console.error("UpdatesModal checkIfSeen error:", e);
            }
        };
        checkIfSeen();
    }, []);

    const closeModal = async () => {
        setVisible(false);
        try {
            await AsyncStorage.setItem(userPreferences.CHANGELOG_VERSION, APP.changelogVersion);
        } catch (e) {
            console.error("UpdatesModal closeModal error:", e);
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="slide"
            onRequestClose={closeModal}
        >
            <View style={[
                styles.overlay,
                {
                    paddingTop: Math.max(insets.top, 24),
                    paddingBottom: Math.max(insets.bottom, 24),
                }
            ]}>
                <View style={styles.modal} accessibilityViewIsModal>
                    <View style={styles.topRibbon} />
                    <View style={styles.heroRow}>
                        <Ionicons name="snow-outline" size={24} color="#9ebfb0" accessible={false} />
                        <View style={styles.heroIcon}>
                            <Text style={styles.heroEmoji}>🎄</Text>
                        </View>
                        <Ionicons name="snow-outline" size={24} color="#9ebfb0" accessible={false} />
                    </View>
                    <Text style={styles.title} accessibilityRole="header">{language.t("_updatesModalNews")}</Text>
                    <ScrollView
                        style={styles.scrollView}
                        contentContainerStyle={styles.updates}
                        showsVerticalScrollIndicator={false}
                    >
                        {updates.map((update) => (
                            <View key={update.id} style={styles.updateCard}>
                                <View style={[styles.updateIcon, { backgroundColor: update.background }]}>
                                    <Ionicons name={update.icon} size={22} color={update.color} accessible={false} />
                                </View>
                                <Text style={styles.update}>{update.text}</Text>
                            </View>
                        ))}
                    </ScrollView>
                    <TouchableOpacity style={styles.closeButton} onPress={closeModal} accessibilityRole="button">
                        <Text style={styles.closeText}>{language.t("_updatesButton")}</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(17, 43, 31, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 24,
    },
    modal: {
        backgroundColor: '#fffaf5',
        padding: 20,
        borderRadius: 24,
        width: '100%',
        maxWidth: 480,
        maxHeight: '80%',
        gap: 14,
        borderWidth: 1,
        borderColor: '#eadccf',
        elevation: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.2,
        shadowRadius: 20,
        overflow: 'hidden',
    },
    topRibbon: {
        height: 7,
        backgroundColor: '#a63238',
        marginHorizontal: -20,
        marginTop: -20,
        marginBottom: 8,
    },
    heroRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 24,
    },
    heroIcon: {
        width: 68,
        height: 68,
        borderRadius: 20,
        backgroundColor: '#e5f1e7',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#cde4d1',
    },
    heroEmoji: {
        fontSize: 38,
    },
    title: {
        fontFamily: fonts.bold,
        fontSize: 23,
        color: '#8f2f34',
        textAlign: 'center',
    },
    scrollView: {
        flexShrink: 1,
    },
    updates: {
        gap: 10,
    },
    updateCard: {
        minHeight: 62,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: '#fff',
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#efe8df',
    },
    updateIcon: {
        width: 38,
        height: 38,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    update: {
        flex: 1,
        fontFamily: fonts.medium,
        color: '#332b27',
        fontSize: 15,
        lineHeight: 21,
        textAlign: 'auto',
    },
    closeButton: {
        minHeight: 48,
        borderRadius: 12,
        backgroundColor: '#a63238',
        alignItems: 'center',
        justifyContent: 'center',
    },
    closeText: {
        fontFamily: fonts.bold,
        color: '#fff',
        fontSize: 15,
    },
});
