import { useContext } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LangContext } from '../../utils/LangContext';
import { fonts } from '../../utils/fonts';
import { getPatternCover } from '../../utils/pattern-resources';

const christmasPatternCover = getPatternCover('navidad-christmas-tree-star');

export default function ChristmasHome() {
    const { language } = useContext(LangContext);
    const router = useRouter();
    const title = language.t('_homeChristmasSpecial');
    const action = language.t('_homeViewDesigns');

    return (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel={`${title}. ${action}`}
            onPress={() => router.navigate({ pathname: '/explore', params: { category: 'Navidad' } })}
        >
            <View style={styles.patternFrame} accessible={false} pointerEvents="none">
                <Image
                    source={{ uri: christmasPatternCover }}
                    style={styles.patternImage}
                    contentFit="contain"
                />
            </View>
            <View style={styles.content}>
                <Text style={styles.title}>{title}</Text>
                <View style={styles.action}>
                    <Text style={styles.actionText}>{action}</Text>
                    <Feather name="arrow-right" size={18} color="#f6d78e" />
                </View>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 16,
        minHeight: 136,
        marginHorizontal: 20,
        marginTop: 20,
        padding: 20,
        borderRadius: 24,
        backgroundColor: '#173d35',
        borderWidth: 1,
        borderColor: '#346753',
    },
    patternFrame: {
        padding: 3,
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: '#f6d78e',
        borderRadius: 18,
    },
    patternImage: {
        width: 82,
        height: 82,
        borderRadius: 14,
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
        color: '#f6d78e',
    },
});
