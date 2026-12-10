import { useContext, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Header from '../src/components/header';
import { LangContext } from '../src/utils/LangContext';
import { fonts } from '../src/utils/fonts';
import { COUNT_OPTIONS, estimateThreadUsage, parseDecimal } from '../src/utils/thread-usage';
import { threadUsageCopy } from '../src/utils/thread-usage-copy';
import { recordEvent } from '../src/utils/usage-events';

const STRAND_OPTIONS = [1, 2, 3, 4, 5, 6];

function NumberField({ label, value, onChangeText, placeholder, decimal = false, labelStyle }) {
    return <View style={styles.field}>
        <Text style={[styles.fieldLabel, labelStyle]}>{label}</Text>
        <TextInput
            style={styles.input}
            value={value}
            onChangeText={onChangeText}
            keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
            placeholder={placeholder}
            placeholderTextColor="#aa9d96"
            maxLength={decimal ? 9 : 8}
            selectTextOnFocus
        />
    </View>;
}

export default function ThreadUsageScreen() {
    const { language } = useContext(LangContext);
    const t = threadUsageCopy(language.locale);
    const insets = useSafeAreaInsets();
    const locale = language.locale?.startsWith('es') ? 'es-ES' : 'en-US';
    const [mode, setMode] = useState('color');
    const [stitches, setStitches] = useState('');
    const [colors, setColors] = useState('3');
    const [countIndex, setCountIndex] = useState(1);
    const [strands, setStrands] = useState(2);
    const [skeinLength, setSkeinLength] = useState('8');
    const [price, setPrice] = useState('');

    const stitchesNumber = Number(stitches);
    const colorsNumber = mode === 'color' ? 1 : Number(colors);
    const lengthNumber = parseDecimal(skeinLength);
    const priceNumber = parseDecimal(price);
    const result = useMemo(() => estimateThreadUsage({
        stitches: stitchesNumber,
        stitchesPerInch: COUNT_OPTIONS[countIndex].stitchesPerInch,
        strands,
        colors: colorsNumber,
        skeinLength: lengthNumber,
        pricePerSkein: priceNumber,
    }), [stitchesNumber, countIndex, strands, colorsNumber, lengthNumber, priceNumber]);

    const number = (value, digits = 1) => new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(value);
    const money = value => new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(value);
    const emptyMessage = !stitches.trim() ? t.enterStitches :
        !Number.isSafeInteger(stitchesNumber) || stitchesNumber < 1 ? t.invalidStitches :
        mode === 'project' && (!Number.isSafeInteger(colorsNumber) || colorsNumber < 1 || colorsNumber > stitchesNumber) ? t.invalidColors : t.invalidLength;
    const invalidMoney = price.trim() && priceNumber === null;

    return <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
        <Stack.Screen options={{ header: () => <Header title={t.shortTitle} /> }} />
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 20) + 32 }]}>
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>{t.project}</Text>
                <Text style={styles.fieldLabel}>{t.mode}</Text>
                <View style={styles.modeRow}>
                    {[{ id: 'color', label: t.oneColor }, { id: 'project', label: t.wholeProject }].map(option =>
                        <TouchableOpacity key={option.id} accessibilityRole="button" style={[styles.modeButton, mode === option.id && styles.modeButtonActive]} onPress={() => { setMode(option.id); recordEvent('ui_action', { screen: 'thread_usage', action: option.id === 'color' ? 'single_color' : 'whole_project' }); }}>
                            <Text style={[styles.modeText, mode === option.id && styles.modeTextActive]}>{option.label}</Text>
                        </TouchableOpacity>)}
                </View>
                <NumberField label={mode === 'color' ? t.colorStitches : t.stitches} value={stitches} onChangeText={setStitches} placeholder="1000" />
                {mode === 'project' ? <NumberField label={t.colors} value={colors} onChangeText={setColors} placeholder="3" /> : null}
                <Text style={styles.fieldLabel}>{t.count}</Text>
                <View style={styles.optionRow}>{COUNT_OPTIONS.map((option, index) =>
                    <TouchableOpacity key={option.label} accessibilityRole="button" style={[styles.optionButton, countIndex === index && styles.optionButtonActive]} onPress={() => setCountIndex(index)}>
                        <Text style={[styles.optionText, countIndex === index && styles.optionTextActive]}>{option.label}{option.overTwo ? ` · ${t.overTwo}` : ''}</Text>
                    </TouchableOpacity>)}</View>
                <Text style={styles.fieldLabel}>{t.strands}</Text>
                <View style={styles.optionRow}>{STRAND_OPTIONS.map(value =>
                    <TouchableOpacity key={value} accessibilityRole="button" style={[styles.optionButton, strands === value && styles.optionButtonActive]} onPress={() => setStrands(value)}>
                        <Text style={[styles.optionText, strands === value && styles.optionTextActive]}>{value}</Text>
                    </TouchableOpacity>)}</View>
                <NumberField label={t.skeinLength} value={skeinLength} onChangeText={setSkeinLength} placeholder="8" decimal />
            </View>

            <View style={styles.card}>
                <Text style={styles.sectionTitle}>{t.cost}</Text>
                <View style={styles.costRow}>
                    <NumberField label={t.price} value={price} onChangeText={setPrice} placeholder="1,80" decimal labelStyle={styles.costLabel} />
                </View>
                {invalidMoney ? <Text style={styles.costError}>{t.invalidMoney}</Text> : null}
            </View>

            <View style={styles.card}>
                <Text style={styles.sectionTitle}>{t.results}</Text>
                {!result ? <Text style={styles.empty}>{emptyMessage}</Text> : <>
                    <View style={styles.primaryResult}>
                        <Text style={styles.resultLabel}>{t.metres}</Text>
                        <Text style={styles.primaryValue}>{number(result.workingMetres, result.workingMetres < 1 ? 2 : 1)} m</Text>
                    </View>
                    <View style={styles.resultLine}>
                        <Text style={styles.resultLabel}>{t.skeins}</Text>
                        <Text style={styles.resultValue}>{number(result.skeinsToBuy, 0)}</Text>
                    </View>
                    <View style={styles.resultLine}>
                        <Text style={styles.resultLabel}>{t.totalCost}</Text>
                        <Text style={[styles.resultValue, result.totalCost !== null && styles.totalCostValue]}>{result.totalCost === null ? '—' : money(result.totalCost)}</Text>
                    </View>
                    {result.totalCost === null ? <Text style={styles.help}>{t.priceHint}</Text> : null}
                </>}
            </View>
        </ScrollView>
    </KeyboardAvoidingView>;
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#faf7f3' },
    content: { padding: 18, gap: 14 },
    card: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#eee3dc', borderRadius: 20, padding: 18, gap: 14 },
    sectionTitle: { fontFamily: fonts.bold, fontSize: 17, color: '#30201c' },
    field: { flex: 1, gap: 7 },
    fieldLabel: { fontFamily: fonts.medium, fontSize: 13, color: '#49332b' },
    input: { height: 48, borderRadius: 12, borderWidth: 1, borderColor: '#e8d9d0', backgroundColor: '#fdfbf9', paddingHorizontal: 13, fontFamily: fonts.medium, fontSize: 16, color: '#30201c' },
    modeRow: { flexDirection: 'row', gap: 8 },
    modeButton: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 40, borderRadius: 10, borderWidth: 1, borderColor: '#eee0d8', backgroundColor: '#f4eee9' },
    modeButtonActive: { backgroundColor: '#9e493c', borderColor: '#9e493c' },
    modeText: { fontFamily: fonts.medium, fontSize: 12, color: '#715c52' },
    modeTextActive: { color: '#fff' },
    optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    optionButton: { minWidth: 45, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 11, paddingVertical: 9, borderRadius: 10, borderWidth: 1, borderColor: '#eee0d8', backgroundColor: '#f4eee9' },
    optionButtonActive: { backgroundColor: '#9e493c', borderColor: '#9e493c' },
    optionText: { fontFamily: fonts.medium, fontSize: 12, color: '#715c52' },
    optionTextActive: { color: '#fff' },
    costRow: { flexDirection: 'row', gap: 12 },
    costLabel: { minHeight: 34 },
    costError: { fontFamily: fonts.regular, fontSize: 11, color: '#a25034' },
    primaryResult: { borderRadius: 14, padding: 16, backgroundColor: '#fbe9e3' },
    resultLabel: { fontFamily: fonts.regular, fontSize: 12, color: '#786b65', flex: 1 },
    primaryValue: { fontFamily: fonts.bold, fontSize: 26, color: '#9e493c', marginTop: 4 },
    resultLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderBottomWidth: 1, borderBottomColor: '#f1e7e1', paddingVertical: 7 },
    resultValue: { fontFamily: fonts.bold, fontSize: 16, color: '#30201c' },
    totalCostValue: { color: '#d35400' },
    empty: { fontFamily: fonts.regular, fontSize: 13, color: '#8b7b73', paddingVertical: 14 },
    help: { fontFamily: fonts.regular, fontSize: 11, color: '#86776e' },
});
