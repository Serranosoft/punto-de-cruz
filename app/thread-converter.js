import { useCallback, useContext, useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Stack, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Header from '../src/components/header';
import { LangContext } from '../src/utils/LangContext';
import { AchievementsContext } from '../src/utils/AchievementsContext';
import { fonts } from '../src/utils/fonts';
import { BRANDS, convertThread, getBrandThreads, getThread, normalizeThreadCode, threadKey } from '../src/utils/thread-catalog';
import { changeThreadQuantity, loadThreadStash, toggleThreadShopping } from '../src/utils/thread-stash';
import { threadCopy } from '../src/utils/thread-converter-copy';
import { recordEvent } from '../src/utils/usage-events';

function Swatch({ hex, large = false }) {
    return <View style={[styles.swatch, large && styles.swatchLarge, { backgroundColor: hex || '#f2eee9', borderColor: hex ? '#ddd4ce' : '#e5ddd6' }]} />;
}

export default function ThreadConverter() {
    const { language } = useContext(LangContext);
    const { unlockAchievement } = useContext(AchievementsContext);
    const t = threadCopy(language.locale);
    const insets = useSafeAreaInsets();
    const [brand, setBrand] = useState('DMC');
    const [input, setInput] = useState('');
    const [stash, setStash] = useState({ inventory: {}, shopping: {} });
    const code = normalizeThreadCode(brand, input);
    const matches = useMemo(() => getThread(brand, code), [brand, code]);
    const selected = useMemo(() => getBrandThreads(brand), [brand]);
    const suggestions = useMemo(() => code && !matches.length ? selected.filter(item => item.code.startsWith(code)).slice(0, 6) : [], [code, matches.length, selected]);
    const targets = useMemo(() => BRANDS.filter(item => item !== brand).map(target => ({
        brand: target, ...convertThread(brand, code, target),
    })), [brand, code]);

    useFocusEffect(useCallback(() => {
        let active = true;
        loadThreadStash().then(state => { if (active) setStash(state); }).catch(console.error);
        return () => { active = false; };
    }, []));

    const save = async (item, destination) => {
        try {
            const state = destination === 'stash'
                ? await changeThreadQuantity(item.brand, item.code, 1)
                : await toggleThreadShopping(item.brand, item.code);
            setStash(state);
            if (destination === 'stash' && Object.values(state.inventory).filter(quantity => quantity > 0).length >= 20) unlockAchievement('coleccionista');
            recordEvent('ui_action', { screen: 'thread_converter', action: destination === 'stash' ? 'add_stash' : 'toggle_shopping' });
        } catch (error) {
            console.error('Thread converter save failed', error);
            Alert.alert(t.saveError);
        }
    };

    const renderThread = (item, source = false, grouped = false) => {
        const key = threadKey(item.brand, item.code);
        const owned = Number(stash.inventory[key] || 0);
        const shopping = Boolean(stash.shopping[key]);
        return <View key={key} style={[styles.resultCard, grouped && styles.groupedThread]}>
            <View style={styles.threadLine}>
                <Swatch hex={item.hex} large={source} />
                <View style={styles.threadText}>
                    <Text style={styles.threadCode}>{item.brand} {item.code}</Text>
                    {item.name ? <Text style={styles.subtle}>{item.name}</Text> : null}
                </View>
            </View>
            <View style={styles.actions}>
                <TouchableOpacity accessibilityRole="button" style={styles.actionButton} onPress={() => save(item, 'stash')}>
                    <Ionicons name="archive-outline" size={17} color="#9e493c" />
                    <Text style={styles.actionText}>{owned ? `${t.inStash} · ${owned}` : t.addStash}</Text>
                </TouchableOpacity>
                <TouchableOpacity accessibilityRole="button" style={[styles.actionButton, shopping && styles.actionActive]} onPress={() => save(item, 'shopping')}>
                    <Ionicons name={shopping ? 'checkmark-circle' : 'cart-outline'} size={17} color="#9e493c" />
                    <Text style={styles.actionText}>{shopping ? t.inShopping : t.addShopping}</Text>
                </TouchableOpacity>
            </View>
        </View>;
    };

    return <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
        <Stack.Screen options={{ header: () => <Header title={t.title} /> }} />
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 20) + 32 }]}>
            <View style={styles.formCard}>
                <Text style={styles.label}>{t.brand}</Text>
                <View style={styles.brandRow}>{BRANDS.map(option => <TouchableOpacity key={option} accessibilityRole="button" style={[styles.brandChip, option === brand && styles.brandChipActive]} onPress={() => { setBrand(option); setInput(''); }}><Text style={[styles.brandText, option === brand && styles.brandTextActive]}>{option}</Text></TouchableOpacity>)}</View>
                <Text style={styles.label}>{t.code}</Text>
                <View style={styles.inputWrap}><Ionicons name="search" size={19} color="#a18c81" /><TextInput style={styles.input} value={input} onChangeText={setInput} autoCapitalize="characters" autoCorrect={false} placeholder={t.placeholder} placeholderTextColor="#aa9d96" maxLength={14} /></View>
                {suggestions.length > 0 && <><Text style={styles.hintTitle}>{t.suggestions}</Text><View style={styles.brandRow}>{suggestions.map(item => <TouchableOpacity key={item.code} style={styles.suggestion} onPress={() => setInput(item.code)}><Text style={styles.suggestionText}>{item.code}</Text></TouchableOpacity>)}</View></>}
            </View>
            {!code ? <Text style={styles.empty}>{t.enterCode}</Text> : !matches.length ? <Text style={styles.empty}>{t.unknown}</Text> : <>
                <Text style={styles.sectionTitle}>{t.source}</Text>
                {renderThread({ brand, code, ...selected.find(item => item.code === code), name: brand === 'DMC' ? matches[0].row?.name || '' : '' }, true)}
                <View style={styles.equivalentsCard}>
                    <Text style={[styles.sectionTitle, styles.equivalentsTitle]}>{t.equivalents}</Text>
                    {targets.map((target, index) => <View key={target.brand} style={[styles.targetSection, index > 0 && styles.targetDivider]}>
                        <Text style={styles.brandHeading}>{target.brand}</Text>
                        {target.results.length ? target.results.map(item => renderThread(item, false, true)) : <>
                            <Text style={styles.noMatch}>{t.noMatch}</Text>
                            {target.alternatives.length ? <><Text style={styles.hintTitle}>{t.alternatives}</Text>{target.alternatives.map(item => renderThread(item, false, true))}</> : null}
                        </>}
                    </View>)}
                </View>
                <View style={styles.disclaimer}><Ionicons name="information-circle-outline" size={17} color="#9e493c" /><Text style={styles.disclaimerText}>{t.swatchInfo}</Text></View>
            </>}
        </ScrollView>
    </KeyboardAvoidingView>;
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#faf7f3' },
    content: { padding: 18, gap: 14 },
    formCard: { padding: 18, backgroundColor: '#fff', borderRadius: 20, borderWidth: 1, borderColor: '#eee3dc' },
    label: { fontFamily: fonts.bold, fontSize: 13, color: '#49332b', marginBottom: 10 },
    brandRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 18 },
    brandChip: { paddingHorizontal: 13, paddingVertical: 9, borderRadius: 10, backgroundColor: '#f4eee9', borderWidth: 1, borderColor: '#eee0d8' },
    brandChipActive: { backgroundColor: '#9e493c', borderColor: '#9e493c' },
    brandText: { fontFamily: fonts.medium, fontSize: 12, color: '#715c52' },
    brandTextActive: { color: '#fff' },
    inputWrap: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderColor: '#e8d9d0', backgroundColor: '#fdfbf9', borderRadius: 12, paddingHorizontal: 13 },
    input: { flex: 1, fontFamily: fonts.medium, fontSize: 17, color: '#30201c', height: 48 },
    hintTitle: { fontFamily: fonts.medium, fontSize: 12, color: '#786b65', marginTop: 14, marginBottom: 9 },
    suggestion: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 14, backgroundColor: '#fbe9e3' },
    suggestionText: { fontFamily: fonts.bold, color: '#9e493c', fontSize: 12 },
    empty: { fontFamily: fonts.regular, textAlign: 'center', color: '#8b7b73', marginVertical: 28 },
    sectionTitle: { fontFamily: fonts.bold, fontSize: 17, color: '#30201c', marginTop: 6, marginBottom: 4 },
    equivalentsCard: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#eee3dc', borderRadius: 20, padding: 18, gap: 14 },
    equivalentsTitle: { marginTop: 0, marginBottom: 0 },
    brandHeading: { fontFamily: fonts.regular, fontSize: 14, color: '#786b65' },
    targetSection: { gap: 9 },
    targetDivider: { borderTopWidth: 1, borderTopColor: '#f1e7e1', paddingTop: 14 },
    resultCard: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#eee3dc', borderRadius: 17, padding: 14, gap: 12 },
    groupedThread: { borderWidth: 0, borderRadius: 0, paddingHorizontal: 0, paddingVertical: 6 },
    threadLine: { flexDirection: 'row', alignItems: 'center', gap: 12 },
    swatch: { width: 40, height: 40, borderRadius: 11, borderWidth: 1 },
    swatchLarge: { width: 48, height: 48 },
    threadText: { flex: 1 },
    threadCode: { fontFamily: fonts.bold, fontSize: 16, color: '#30201c' },
    subtle: { fontFamily: fonts.regular, fontSize: 11, color: '#8b7b73', marginTop: 2 },
    actions: { flexDirection: 'row', gap: 8 },
    actionButton: { flex: 1, minHeight: 39, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, borderRadius: 10, backgroundColor: '#f8eee9', paddingHorizontal: 6 },
    actionActive: { backgroundColor: '#e6f4e8' },
    actionText: { fontFamily: fonts.medium, fontSize: 11, color: '#874837', textAlign: 'center' },
    noMatch: { fontFamily: fonts.medium, fontSize: 13, color: '#895644', paddingVertical: 6 },
    disclaimer: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 13, borderRadius: 13, backgroundColor: '#f8eee9', marginTop: 7 },
    disclaimerText: { flex: 1, fontFamily: fonts.regular, fontSize: 11, lineHeight: 16, color: '#786b65' },
});
