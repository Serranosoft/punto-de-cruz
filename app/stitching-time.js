import { useContext, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Header from '../src/components/header';
import { LangContext } from '../src/utils/LangContext';
import { fonts } from '../src/utils/fonts';
import { estimateStitchingTime, measuredStitchesPerMinute } from '../src/utils/stitching-time';
import { stitchingTimeCopy } from '../src/utils/stitching-time-copy';
import { recordEvent } from '../src/utils/usage-events';

function NumberField({ label, value, onChangeText, placeholder, decimal = false }) {
    return <View style={styles.field}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <TextInput
            style={styles.input}
            value={value}
            onChangeText={onChangeText}
            keyboardType={decimal ? 'decimal-pad' : 'number-pad'}
            placeholder={placeholder}
            placeholderTextColor="#aa9d96"
            maxLength={10}
            selectTextOnFocus
            accessibilityLabel={label}
        />
    </View>;
}

export default function StitchingTimeScreen() {
    const { language } = useContext(LangContext);
    const t = stitchingTimeCopy(language.locale);
    const locale = language.locale?.startsWith('es') ? 'es-ES' : 'en-US';
    const insets = useSafeAreaInsets();
    const [stitches, setStitches] = useState('');
    const [speed, setSpeed] = useState('2');
    const [dailyMinutes, setDailyMinutes] = useState('60');
    const [testStitches, setTestStitches] = useState('');
    const [elapsedMs, setElapsedMs] = useState(0);
    const [timerRunning, setTimerRunning] = useState(false);
    const startedAt = useRef(null);

    useEffect(() => {
        if (!timerRunning) return;
        const timer = setInterval(() => {
            if (startedAt.current !== null) setElapsedMs(Date.now() - startedAt.current);
        }, 1000);
        return () => clearInterval(timer);
    }, [timerRunning]);

    const startTimer = () => {
        startedAt.current = Date.now();
        setElapsedMs(0);
        setTestStitches('');
        setTimerRunning(true);
        recordEvent('ui_action', { screen: 'stitching_time', action: 'start_speed_test' });
    };

    const stopTimer = () => {
        setElapsedMs(Date.now() - startedAt.current);
        startedAt.current = null;
        setTimerRunning(false);
    };

    const stitchesNumber = Number(stitches);
    const speedNumber = Number(speed.replace(',', '.'));
    const dailyMinutesNumber = Number(dailyMinutes.replace(',', '.'));
    const result = estimateStitchingTime({ stitches: stitchesNumber, stitchesPerMinute: speedNumber, minutesPerDay: dailyMinutesNumber });
    const measuredSpeed = timerRunning ? null : measuredStitchesPerMinute(Number(testStitches), elapsedMs);
    const number = (value, digits = 1) => new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(value);
    const elapsedSeconds = Math.floor(elapsedMs / 1000);
    const timerText = `${Math.floor(elapsedSeconds / 60)}:${String(elapsedSeconds % 60).padStart(2, '0')}`;

    return <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
        <Stack.Screen options={{ header: () => <Header title={t.title} /> }} />
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 20) + 32 }]}>
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>{t.details}</Text>
                <NumberField label={t.stitches} value={stitches} onChangeText={setStitches} placeholder="5000" />
                <NumberField label={t.speed} value={speed} onChangeText={setSpeed} placeholder="2" decimal />
                <NumberField label={t.dailyTime} value={dailyMinutes} onChangeText={setDailyMinutes} placeholder="60" decimal />
            </View>

            <View style={styles.card}>
                <Text style={styles.sectionTitle}>{t.results}</Text>
                {!result ? <Text style={styles.empty}>{!stitches.trim() ? t.empty : t.invalid}</Text> : <>
                    <View style={styles.primaryResult}>
                        <Text style={styles.resultLabel}>{t.hours}</Text>
                        <Text style={styles.primaryValue}>{number(result.totalHours, result.totalHours < 1 ? 2 : 1)} h</Text>
                    </View>
                    <View style={styles.resultLine}>
                        <Text style={styles.resultLabel}>{t.finishDate}</Text>
                        <Text style={styles.resultValue}>{result.finishDate.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })}</Text>
                    </View>
                    <View style={styles.resultLine}>
                        <Text style={styles.resultLabel}>{t.days}</Text>
                        <Text style={styles.resultValue}>{number(result.days, 0)}</Text>
                    </View>
                    <Text style={styles.help}>{t.note}</Text>
                </>}
            </View>

            <View style={styles.card}>
                <Text style={styles.sectionTitle}>{t.test}</Text>
                <Text style={styles.help}>{t.testHint}</Text>
                <Text style={styles.timer} accessibilityLiveRegion="off">{timerText}</Text>
                <TouchableOpacity style={styles.actionButton} accessibilityRole="button" onPress={timerRunning ? stopTimer : startTimer}>
                    <Text style={styles.actionText}>{timerRunning ? t.stop : t.start}</Text>
                </TouchableOpacity>
                {!timerRunning && elapsedMs > 0 ? <>
                    <NumberField label={t.testStitches} value={testStitches} onChangeText={setTestStitches} placeholder="50" />
                    {measuredSpeed ? <Text style={styles.measured}>{t.measured}: {number(measuredSpeed, 2)} {t.perMinute}</Text> : <Text style={styles.help}>{t.minimum}</Text>}
                    <TouchableOpacity
                        style={[styles.secondaryButton, !measuredSpeed && styles.disabledButton]}
                        accessibilityRole="button"
                        disabled={!measuredSpeed}
                        onPress={() => {
                            setSpeed(measuredSpeed.toFixed(2).replace('.', locale === 'es-ES' ? ',' : '.'));
                            recordEvent('ui_action', { screen: 'stitching_time', action: 'use_measured_speed' });
                        }}
                    >
                        <Text style={styles.secondaryText}>{t.useSpeed}</Text>
                    </TouchableOpacity>
                </> : null}
            </View>
        </ScrollView>
    </KeyboardAvoidingView>;
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#faf7f3' },
    content: { padding: 18, gap: 14 },
    card: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#eee3dc', borderRadius: 20, padding: 18, gap: 14 },
    sectionTitle: { fontFamily: fonts.bold, fontSize: 17, color: '#30201c' },
    field: { gap: 7 },
    fieldLabel: { fontFamily: fonts.medium, fontSize: 13, color: '#49332b' },
    input: { height: 48, borderRadius: 12, borderWidth: 1, borderColor: '#e8d9d0', backgroundColor: '#fdfbf9', paddingHorizontal: 13, fontFamily: fonts.medium, fontSize: 16, color: '#30201c' },
    primaryResult: { borderRadius: 14, padding: 16, backgroundColor: '#e7f4f2' },
    resultLabel: { fontFamily: fonts.regular, fontSize: 12, color: '#786b65', flex: 1 },
    primaryValue: { fontFamily: fonts.bold, fontSize: 26, color: '#1f7477', marginTop: 4 },
    resultLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderBottomWidth: 1, borderBottomColor: '#f1e7e1', paddingVertical: 7 },
    resultValue: { flexShrink: 1, textAlign: 'right', fontFamily: fonts.bold, fontSize: 15, color: '#30201c' },
    empty: { fontFamily: fonts.regular, fontSize: 13, color: '#8b7b73', paddingVertical: 14 },
    help: { fontFamily: fonts.regular, fontSize: 11, lineHeight: 16, color: '#86776e' },
    timer: { fontFamily: fonts.bold, fontSize: 32, color: '#30201c', textAlign: 'center', fontVariant: ['tabular-nums'] },
    actionButton: { minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: '#1f7477' },
    actionText: { fontFamily: fonts.bold, fontSize: 14, color: '#fff' },
    secondaryButton: { minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 1, borderColor: '#1f7477', backgroundColor: '#e7f4f2' },
    secondaryText: { fontFamily: fonts.bold, fontSize: 13, color: '#1f7477' },
    disabledButton: { opacity: 0.45 },
    measured: { fontFamily: fonts.medium, fontSize: 13, color: '#1f7477' },
});
