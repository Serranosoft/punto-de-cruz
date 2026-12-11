import { useContext, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Header from '../src/components/header';
import { LangContext } from '../src/utils/LangContext';
import { fonts } from '../src/utils/fonts';
import { FABRIC_COUNTS, getNeedleRecommendation } from '../src/utils/needle-advisor';
import { needleAdvisorCopy } from '../src/utils/needle-advisor-copy';
import { recordEvent } from '../src/utils/usage-events';

const FABRICS = ['aida', 'linen', 'evenweave'];

export default function NeedleAdvisorScreen() {
    const { language } = useContext(LangContext);
    const t = needleAdvisorCopy(language.locale);
    const insets = useSafeAreaInsets();
    const [fabric, setFabric] = useState('aida');
    const [count, setCount] = useState(14);
    const recommendation = getNeedleRecommendation(fabric, count);
    const stitchCount = new Intl.NumberFormat(language.locale?.startsWith('es') ? 'es-ES' : 'en-US', { maximumFractionDigits: 1 }).format(recommendation.stitchCount);

    const selectFabric = nextFabric => {
        const currentStitchCount = fabric === 'aida' ? count : count / 2;
        const nextCount = FABRIC_COUNTS[nextFabric].reduce((closest, option) => {
            const optionStitchCount = nextFabric === 'aida' ? option : option / 2;
            const closestStitchCount = nextFabric === 'aida' ? closest : closest / 2;
            return Math.abs(optionStitchCount - currentStitchCount) < Math.abs(closestStitchCount - currentStitchCount) ? option : closest;
        });
        setFabric(nextFabric);
        setCount(nextCount);
        recordEvent('ui_action', { screen: 'needle_advisor', action: 'select_fabric' });
    };

    return <View style={styles.container}>
        <Stack.Screen options={{ header: () => <Header title={t.title} /> }} />
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 20) + 32 }]}>
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>{t.details}</Text>
                <Text style={styles.fieldLabel}>{t.fabric}</Text>
                <View style={styles.optionRow}>
                    {FABRICS.map(option => <TouchableOpacity
                        key={option}
                        style={[styles.optionButton, fabric === option && styles.optionButtonActive]}
                        onPress={() => selectFabric(option)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: fabric === option }}
                    >
                        <Text style={[styles.optionText, fabric === option && styles.optionTextActive]}>{t[option]}</Text>
                    </TouchableOpacity>)}
                </View>
                <Text style={styles.fieldLabel}>{t.count}</Text>
                <View style={styles.optionRow}>
                    {FABRIC_COUNTS[fabric].map(option => <TouchableOpacity
                        key={option}
                        style={[styles.optionButton, count === option && styles.optionButtonActive]}
                        onPress={() => setCount(option)}
                        accessibilityRole="button"
                        accessibilityState={{ selected: count === option }}
                    >
                        <Text style={[styles.optionText, count === option && styles.optionTextActive]}>{option} ct</Text>
                    </TouchableOpacity>)}
                </View>
                {recommendation.overTwo ? <Text style={styles.help}>{t.overTwo}</Text> : null}
            </View>

            <View style={styles.card}>
                <Text style={styles.sectionTitle}>{t.results}</Text>
                <View style={styles.primaryResult}>
                    <Text style={styles.resultLabel}>{t.needleSize}</Text>
                    <Text style={styles.primaryValue}>#{recommendation.needle}</Text>
                </View>
                <View style={styles.resultLine}>
                    <Text style={styles.resultLabel}>{t.strands}</Text>
                    <Text style={styles.resultValue}>{recommendation.strands}</Text>
                </View>
                <View style={styles.resultLine}>
                    <Text style={styles.resultLabel}>{t.stitchCount}</Text>
                    <Text style={styles.resultValue}>{stitchCount}</Text>
                </View>
                <View style={styles.resultLine}>
                    <Text style={styles.resultLabel}>{t.needleType}</Text>
                    <Text style={styles.resultValue}>{t.tapestry}</Text>
                </View>
            </View>

            <View style={styles.card}>
                <Text style={styles.sectionTitle}>{t.coverage}</Text>
                <Text style={styles.advice}>{t[`coverage${recommendation.coverage[0].toUpperCase()}${recommendation.coverage.slice(1)}`]}</Text>
            </View>
        </ScrollView>
    </View>;
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#faf7f3' },
    content: { padding: 18, gap: 14 },
    card: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#eee3dc', borderRadius: 20, padding: 18, gap: 14 },
    sectionTitle: { fontFamily: fonts.bold, fontSize: 17, color: '#30201c' },
    fieldLabel: { fontFamily: fonts.medium, fontSize: 13, color: '#49332b' },
    optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    optionButton: { minHeight: 40, minWidth: 64, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: '#eee0d8', backgroundColor: '#f4eee9' },
    optionButtonActive: { backgroundColor: '#8c5a36', borderColor: '#8c5a36' },
    optionText: { fontFamily: fonts.medium, fontSize: 13, color: '#715c52' },
    optionTextActive: { color: '#fff' },
    primaryResult: { borderRadius: 14, padding: 16, backgroundColor: '#f8efe5' },
    resultLabel: { fontFamily: fonts.regular, fontSize: 12, color: '#786b65', flex: 1 },
    primaryValue: { fontFamily: fonts.bold, fontSize: 26, color: '#8c5a36', marginTop: 4 },
    resultLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderBottomWidth: 1, borderBottomColor: '#f1e7e1', paddingVertical: 7 },
    resultValue: { flexShrink: 1, textAlign: 'right', fontFamily: fonts.bold, fontSize: 15, color: '#30201c' },
    advice: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21, color: '#49332b' },
    help: { fontFamily: fonts.regular, fontSize: 11, lineHeight: 16, color: '#86776e' },
});
