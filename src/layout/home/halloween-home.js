import { useContext } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LangContext } from '../../utils/LangContext';
import { fonts } from '../../utils/fonts';

export default function HalloweenHome() {
    const { language } = useContext(LangContext);
    const router = useRouter();
    const title = language.t('_homeHalloweenSpecial');
    const action = language.t('_homeViewDesigns');

    return (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel={`${title}. ${action}`}
            onPress={() => router.navigate({ pathname: '/explore', params: { category: 'Halloween' } })}
        >
            <View style={styles.decoration} accessible={false} pointerEvents="none">
                <Text style={styles.pumpkin}>🎃</Text>
            </View>
            <View style={styles.content}>
                <Text style={styles.title}>{title}</Text>
                <View style={styles.action}>
                    <Text style={styles.actionText}>{action}</Text>
                    <Feather name="arrow-right" size={18} color="#ffc48b" />
                </View>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 18,
        minHeight: 136,
        marginHorizontal: 20,
        marginTop: 20,
        padding: 20,
        borderRadius: 24,
        backgroundColor: '#2b1b35',
        borderWidth: 1,
        borderColor: '#51334e',
    },
    decoration: {
        width: 72,
        height: 72,
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#ffddb5',
    },
    pumpkin: {
        fontSize: 42,
    },
    content: {
        flex: 1,
        minWidth: 0,
    },
    title: {
        fontFamily: fonts.bold,
        fontSize: 22,
        color: '#fff',
    },
    action: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 10,
    },
    actionText: {
        flexShrink: 1,
        fontFamily: fonts.medium,
        fontSize: 14,
        color: '#ffc48b',
    },
});
