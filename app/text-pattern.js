import { useContext, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Svg, { Line, Path, Rect } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import Header from '../src/components/header';
import { LangContext } from '../src/utils/LangContext';
import { fonts } from '../src/utils/fonts';
import { buildTextPattern, TEXT_FONTS, TEXT_FRAMES, TEXT_MOTIFS, TEXT_SIZES } from '../src/utils/text-pattern';
import { textPatternPdfHtml } from '../src/utils/text-pattern-pdf';
import { textPatternCopy } from '../src/utils/text-pattern-copy';
import { recordEvent } from '../src/utils/usage-events';

const ACCENT = '#4f5f91';
const COLORS = ['#30201C', '#D35400', '#A04768', '#4F5F91', '#1F7477', '#6E5494', '#B28B45', '#1F5134'];
const validColor = color => /^#[0-9a-f]{6}$/i.test(color);

function OptionPicker({ label, options, value, onChange, t }) {
    return <View style={styles.optionGroup}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <View style={styles.optionRow}>{options.map(option => <TouchableOpacity key={option}
            style={[styles.chip, value === option && styles.chipActive]}
            onPress={() => onChange(option)} accessibilityRole="button" accessibilityState={{ selected: value === option }}>
            <Text style={[styles.chipText, value === option && styles.chipTextActive]}>{typeof option === 'number' ? t[`size${option}`] : t[option]}</Text>
        </TouchableOpacity>)}</View>
    </View>;
}

function ColorPicker({ label, value, onChange, t }) {
    return <View style={styles.optionGroup}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <View style={styles.colorRow}>{COLORS.map(color => <TouchableOpacity key={color}
            style={[styles.swatchButton, value.toUpperCase() === color && styles.swatchSelected]}
            onPress={() => onChange(color)} accessibilityRole="button" accessibilityLabel={`${label} ${color}`}
            accessibilityState={{ selected: value.toUpperCase() === color }}>
            <View style={[styles.swatch, { backgroundColor: color }]} />
        </TouchableOpacity>)}</View>
        <View style={styles.hexRow}>
            <Text style={styles.hexLabel}>{t.colorCode}</Text>
            <TextInput style={styles.hexInput} value={value} onChangeText={next => onChange(next.toUpperCase())}
                autoCapitalize="characters" maxLength={7} placeholder="#4F5F91" accessibilityLabel={`${label}: ${t.colorCode}`} />
        </View>
        {!validColor(value) ? <Text style={styles.error}>{t.invalidColor}</Text> : null}
    </View>;
}

function PatternPreview({ pattern, textColor, accentColor }) {
    const cell = 8;
    const textPath = pattern.stitches.filter(stitch => stitch.kind === 'text').map(({ x, y }) =>
        `M${x * cell + 1.5} ${y * cell + 1.5}l5 5m0 -5l-5 5`).join('');
    return <View style={styles.previewViewport}>
        <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={styles.previewScroll}>
            <ScrollView nestedScrollEnabled style={styles.previewVertical}>
                <Svg width={pattern.width * cell} height={pattern.height * cell}>
                    <Rect x={0} y={0} width={pattern.width * cell} height={pattern.height * cell} fill="#fff" />
                    {pattern.stitches.filter(stitch => stitch.kind === 'accent').map(({ x, y }) =>
                        <Rect key={`${x}-${y}`} x={x * cell + 2.2} y={y * cell + 2.2} width={3.6} height={3.6} fill={accentColor} />)}
                    <Path d={textPath} fill="none" stroke={textColor} strokeWidth={1.35} strokeLinecap="round" />
                    {Array.from({ length: pattern.width + 1 }, (_, x) =>
                        <Line key={`x${x}`} x1={x * cell} y1={0} x2={x * cell} y2={pattern.height * cell}
                            stroke={x % 10 === 0 ? '#aaa' : '#e3e3e3'} strokeWidth={x % 10 === 0 ? 0.9 : 0.45} />)}
                    {Array.from({ length: pattern.height + 1 }, (_, y) =>
                        <Line key={`y${y}`} x1={0} y1={y * cell} x2={pattern.width * cell} y2={y * cell}
                            stroke={y % 10 === 0 ? '#aaa' : '#e3e3e3'} strokeWidth={y % 10 === 0 ? 0.9 : 0.45} />)}
                </Svg>
            </ScrollView>
        </ScrollView>
    </View>;
}

export default function TextPatternScreen() {
    const { language } = useContext(LangContext);
    const t = textPatternCopy(language.locale);
    const insets = useSafeAreaInsets();
    const [text, setText] = useState('');
    const [font, setFont] = useState('classic');
    const [size, setSize] = useState(1);
    const [frame, setFrame] = useState('none');
    const [motif, setMotif] = useState('none');
    const [textColor, setTextColor] = useState('#4F5F91');
    const [accentColor, setAccentColor] = useState('#D35400');
    const [exporting, setExporting] = useState(false);
    const pattern = useMemo(() => buildTextPattern(text, { font, size, frame, motif }), [text, font, size, frame, motif]);
    const canExport = Boolean(pattern && validColor(textColor) && validColor(accentColor) && !exporting);
    const number = value => new Intl.NumberFormat(language.locale?.startsWith('es') ? 'es-ES' : 'en-US').format(value);

    const exportPdf = async () => {
        if (!canExport) return;
        setExporting(true);
        try {
            const html = textPatternPdfHtml(pattern, text.trim(), textColor, accentColor, t);
            const { uri } = await Print.printToFileAsync({ html });
            if (Platform.OS !== 'web') await Sharing.shareAsync(uri, { UTI: 'com.adobe.pdf', mimeType: 'application/pdf' });
            recordEvent('ui_action', { screen: 'text_pattern', action: 'export_pdf' });
        } catch (error) {
            console.error('Text pattern PDF export failed', error);
            Alert.alert(t.title, t.exportError);
        } finally { setExporting(false); }
    };

    return <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
        <Stack.Screen options={{ header: () => <Header title={t.title} /> }} />
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 20) + 32 }]}>
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>{t.inputTitle}</Text>
                <Text style={styles.fieldLabel}>{t.textLabel}</Text>
                <TextInput style={styles.textInput} value={text} onChangeText={setText} placeholder={t.placeholder}
                    placeholderTextColor="#aa9d96" multiline maxLength={120} textAlignVertical="top"
                    accessibilityLabel={t.textLabel} />
            </View>

            <View style={styles.card}>
                <Text style={styles.sectionTitle}>{t.design}</Text>
                <OptionPicker label={t.font} options={TEXT_FONTS} value={font} onChange={setFont} t={t} />
                <OptionPicker label={t.size} options={TEXT_SIZES} value={size} onChange={setSize} t={t} />
                <ColorPicker label={t.textColor} value={textColor} onChange={setTextColor} t={t} />
            </View>

            <View style={styles.card}>
                <Text style={styles.sectionTitle}>{t.decoration}</Text>
                <OptionPicker label={t.frame} options={TEXT_FRAMES} value={frame} onChange={setFrame} t={t} />
                <OptionPicker label={t.motif} options={TEXT_MOTIFS} value={motif} onChange={setMotif} t={t} />
                <ColorPicker label={t.accentColor} value={accentColor} onChange={setAccentColor} t={t} />
            </View>

            <View style={styles.card}>
                <Text style={styles.sectionTitle}>{t.preview}</Text>
                {!pattern ? <Text style={styles.help}>{t.empty}</Text> : <>
                    <PatternPreview pattern={pattern} textColor={validColor(textColor) ? textColor : ACCENT}
                        accentColor={validColor(accentColor) ? accentColor : '#D35400'} />
                    <View style={styles.scrollHintRow}>
                        <Ionicons name="hand-left-outline" size={17} color="#86776e" accessible={false} />
                        <Text style={[styles.help, styles.scrollHintText]}>{t.scrollHint}</Text>
                    </View>
                    <Text style={styles.dimensions}>{t.dimensions}: {number(pattern.width)} × {number(pattern.height)} {t.stitches}</Text>
                    <Text style={styles.counts}>{t.total}: {number(pattern.stitches.length)} {t.stitches}</Text>
                </>}
                <TouchableOpacity style={[styles.exportButton, !canExport && styles.disabled]} onPress={exportPdf}
                    disabled={!canExport} accessibilityRole="button" accessibilityState={{ disabled: !canExport, busy: exporting }}>
                    {exporting ? <ActivityIndicator size="small" color="#fff" /> : <Ionicons name="document-text-outline" size={19} color="#fff" />}
                    <Text style={styles.exportText}>{exporting ? t.exporting : t.export}</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    </KeyboardAvoidingView>;
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#faf7f3' },
    content: { padding: 18, gap: 14 },
    card: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#eee3dc', borderRadius: 20, padding: 18, gap: 14 },
    sectionTitle: { fontFamily: fonts.bold, fontSize: 17, color: '#30201c' },
    fieldLabel: { fontFamily: fonts.medium, fontSize: 13, color: '#49332b' },
    textInput: { minHeight: 96, maxHeight: 180, borderRadius: 12, borderWidth: 1, borderColor: '#e8d9d0', backgroundColor: '#fdfbf9', padding: 13, fontFamily: fonts.medium, fontSize: 16, color: '#30201c' },
    optionGroup: { gap: 8 },
    optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    chip: { minHeight: 40, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 13, borderRadius: 10, borderWidth: 1, borderColor: '#eee0d8', backgroundColor: '#f4eee9' },
    chipActive: { backgroundColor: ACCENT, borderColor: ACCENT },
    chipText: { fontFamily: fonts.medium, fontSize: 12, color: '#715c52' },
    chipTextActive: { color: '#fff' },
    colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
    swatchButton: { width: 36, height: 36, borderRadius: 10, borderWidth: 2, borderColor: 'transparent', alignItems: 'center', justifyContent: 'center' },
    swatchSelected: { borderColor: ACCENT },
    swatch: { width: 26, height: 26, borderRadius: 7 },
    hexRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    hexLabel: { flex: 1, fontFamily: fonts.regular, fontSize: 12, color: '#786b65' },
    hexInput: { width: 112, height: 42, borderRadius: 10, borderWidth: 1, borderColor: '#e8d9d0', backgroundColor: '#fdfbf9', paddingHorizontal: 10, fontFamily: fonts.medium, fontSize: 13, color: '#30201c' },
    error: { fontFamily: fonts.regular, fontSize: 11, color: '#a25034' },
    previewViewport: { maxHeight: 320, borderRadius: 12, borderWidth: 1, borderColor: '#e8d9d0', overflow: 'hidden' },
    previewScroll: { minWidth: '100%', justifyContent: 'center' },
    previewVertical: { maxHeight: 320 },
    scrollHintRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
    scrollHintText: { flex: 1 },
    help: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17, color: '#86776e' },
    dimensions: { fontFamily: fonts.bold, fontSize: 13, color: '#30201c' },
    counts: { fontFamily: fonts.regular, fontSize: 12, color: '#786b65' },
    exportButton: { minHeight: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, borderRadius: 12, backgroundColor: ACCENT },
    exportText: { fontFamily: fonts.bold, fontSize: 14, color: '#fff' },
    disabled: { opacity: 0.45 },
});
