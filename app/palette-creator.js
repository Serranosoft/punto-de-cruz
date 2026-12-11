import { useCallback, useContext, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Stack, useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import * as ImagePicker from 'expo-image-picker';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import Header from '../src/components/header';
import { fonts } from '../src/utils/fonts';
import { LangContext } from '../src/utils/LangContext';
import { paletteCopy } from '../src/utils/palette-copy';
import { PALETTE_THEMES, matchPalette, paletteCandidates, paletteTargets } from '../src/utils/palette-builder';
import { palettePhotoHtml } from '../src/utils/palette-photo';
import { deletePalette, loadPalettes, savePalette } from '../src/utils/palette-storage';
import { loadThreadStash } from '../src/utils/thread-stash';
import { recordEvent } from '../src/utils/usage-events';

const ACCENT = '#a04768';
const MODE_ROWS = [
    ['complementary', 'photo'],
    ['automatic', 'analogous', 'theme'],
];

function ColorStrip({ threads, compact = false }) {
    return <View style={[styles.strip, compact && styles.compactStrip]}>
        {threads.map(thread => <View key={`${thread.brand}:${thread.code}`} style={[styles.stripColor, { backgroundColor: thread.hex }]} />)}
    </View>;
}

export default function PaletteCreatorScreen() {
    const { language } = useContext(LangContext);
    const t = paletteCopy(language.locale);
    const insets = useSafeAreaInsets();
    const [mode, setMode] = useState('automatic');
    const [theme, setTheme] = useState('christmas');
    const [count, setCount] = useState(5);
    const [stashOnly, setStashOnly] = useState(false);
    const [inventory, setInventory] = useState({});
    const [threads, setThreads] = useState([]);
    const [favorites, setFavorites] = useState([]);
    const [photo, setPhoto] = useState(null);
    const [photoHtml, setPhotoHtml] = useState(null);
    const [photoColors, setPhotoColors] = useState(null);
    const [photoBusy, setPhotoBusy] = useState(false);
    const [saving, setSaving] = useState(false);
    const [paletteLabel, setPaletteLabel] = useState('');
    const [savedId, setSavedId] = useState(null);
    const [paletteToDelete, setPaletteToDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const candidates = useMemo(() => paletteCandidates(inventory, stashOnly), [inventory, stashOnly]);

    useFocusEffect(useCallback(() => {
        let active = true;
        Promise.all([loadThreadStash(), loadPalettes()]).then(([stash, saved]) => {
            if (active) { setInventory(stash.inventory); setFavorites(saved); }
        }).catch(error => { console.error('Palette load failed', error); if (active) Alert.alert(t.title, t.error); });
        return () => { active = false; };
    }, [t.title, t.error]));

    const choosePhoto = async () => {
        try {
            const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: false, quality: 0.8 });
            if (result.canceled || !result.assets?.[0]?.uri) return;
            setPhotoBusy(true);
            setPhotoColors(null);
            setThreads([]);
            setSavedId(null);
            const resized = await manipulateAsync(result.assets[0].uri, [{ resize: { width: 120 } }],
                { format: SaveFormat.JPEG, compress: 0.7, base64: true });
            if (!resized.base64) throw new Error('Missing image data');
            setPhoto(result.assets[0].uri);
            setPhotoHtml(palettePhotoHtml(resized.base64, 8));
            recordEvent('ui_action', { screen: 'palette_creator', action: 'choose_photo' });
        } catch (error) {
            console.error('Palette photo failed', error);
            setPhotoBusy(false);
            Alert.alert(t.title, t.photoError);
        }
    };

    const generate = () => {
        if (stashOnly && !candidates.length) { Alert.alert(t.title, t.emptyStash); return; }
        if (mode === 'photo' && !photoColors?.length) { Alert.alert(t.title, t.noPhoto); return; }
        const targets = mode === 'photo' ? photoColors.slice(0, count) :
            paletteTargets({ mode, theme, count });
        const result = matchPalette(targets, candidates);
        setThreads(result);
        setPaletteLabel(mode === 'theme' ? t[theme] : t[mode]);
        setSavedId(null);
        recordEvent('ui_action', { screen: 'palette_creator', action: 'generate_palette' });
    };

    const save = async () => {
        if (!threads.length || saving) return;
        setSaving(true);
        try {
            const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
            const saved = await savePalette({ id, label: paletteLabel, createdAt: new Date().toISOString(), threads });
            setFavorites(saved);
            setSavedId(id);
            recordEvent('ui_action', { screen: 'palette_creator', action: 'save_palette' });
        } catch (error) { console.error('Palette save failed', error); Alert.alert(t.title, t.error); }
        finally { setSaving(false); }
    };

    const confirmDelete = async () => {
        if (!paletteToDelete || deleting) return;
        const id = paletteToDelete.id;
        setDeleting(true);
        try {
            setFavorites(await deletePalette(id));
            if (savedId === id) setSavedId(null);
            setPaletteToDelete(null);
        } catch (error) { console.error('Palette delete failed', error); Alert.alert(t.title, t.error); }
        finally { setDeleting(false); }
    };

    const chooseMode = value => {
        setMode(value);
        setThreads([]);
        setSavedId(null);
    };

    return <View style={styles.container}>
        <Stack.Screen options={{ header: () => <Header title={t.title} /> }} />
        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: Math.max(insets.bottom, 20) + 32 }]}>
            <View style={styles.card}>
                <Text style={styles.sectionTitle}>{t.setup}</Text>
                <Text style={styles.fieldLabel}>{t.method}</Text>
                <View style={styles.modeRows}>{MODE_ROWS.map((row, index) =>
                    <View key={index} style={styles.modeRow}>{row.map(value =>
                        <TouchableOpacity key={value} accessibilityRole="button"
                            accessibilityState={{ selected: mode === value }} style={[styles.chip, styles.modeChip, mode === value && styles.chipActive]}
                            onPress={() => chooseMode(value)}>
                            <Text style={[styles.chipText, styles.modeChipText, mode === value && styles.chipTextActive]}>{value === 'theme' ? t.themes : t[value]}</Text>
                        </TouchableOpacity>)}</View>)}</View>

                {mode === 'theme' ? <>
                    <Text style={styles.fieldLabel}>{t.theme}</Text>
                    <View style={styles.options}>{Object.keys(PALETTE_THEMES).map(value =>
                        <TouchableOpacity key={value} accessibilityRole="button" accessibilityState={{ selected: theme === value }}
                            style={[styles.chip, theme === value && styles.chipActive]} onPress={() => { setTheme(value); setThreads([]); setSavedId(null); }}>
                            <Text style={[styles.chipText, theme === value && styles.chipTextActive]}>{t[value]}</Text>
                        </TouchableOpacity>)}</View>
                </> : null}

                <Text style={styles.fieldLabel}>{t.count}</Text>
                <View style={styles.options}>{[3, 4, 5, 6, 7, 8].map(value => <TouchableOpacity key={value}
                    accessibilityRole="button" accessibilityState={{ selected: count === value }}
                    style={[styles.countChip, count === value && styles.chipActive]}
                    onPress={() => { setCount(value); setThreads([]); setSavedId(null); }}>
                    <Text style={[styles.chipText, count === value && styles.chipTextActive]}>{value}</Text>
                </TouchableOpacity>)}</View>

                <View style={styles.switchRow}>
                    <View style={styles.switchText}><Text style={styles.fieldLabel}>{t.stashOnly}</Text></View>
                    <Switch value={stashOnly} onValueChange={value => { setStashOnly(value); setThreads([]); setSavedId(null); }}
                        trackColor={{ true: '#e8b8cb', false: '#e9e3df' }} thumbColor={stashOnly ? ACCENT : '#fff'} />
                </View>
                {stashOnly && !candidates.length ? <Text style={styles.warning}>{t.emptyStash}</Text> : null}
                {stashOnly && candidates.length > 0 && candidates.length < count ? <Text style={styles.warning}>{t.fewStash}</Text> : null}

                {mode === 'photo' ? <View style={styles.photoArea}>
                    {photo ? <Image source={{ uri: photo }} style={styles.photoPreview} resizeMode="cover" /> : null}
                    <TouchableOpacity style={styles.secondaryButton} onPress={choosePhoto} accessibilityRole="button">
                        <Ionicons name="image-outline" size={18} color={ACCENT} />
                        <Text style={styles.secondaryText}>{photo ? t.changePhoto : t.choosePhoto}</Text>
                    </TouchableOpacity>
                    {photoBusy ? <ActivityIndicator color={ACCENT} /> : null}
                </View> : null}

                <TouchableOpacity style={[styles.primaryButton, (photoBusy || saving || (stashOnly && !candidates.length)) && styles.disabled]}
                    onPress={generate} disabled={photoBusy || saving || (stashOnly && !candidates.length)} accessibilityRole="button">
                    <Ionicons name="color-palette-outline" size={19} color="#fff" />
                    <Text style={styles.primaryText}>{threads.length ? t.regenerate : t.generate}</Text>
                </TouchableOpacity>
            </View>

            {threads.length ? <View style={styles.card}>
                <Text style={styles.sectionTitle}>{t.palette}</Text>
                <ColorStrip threads={threads} />
                {threads.map(thread => <View key={`${thread.brand}:${thread.code}`} style={styles.threadRow}>
                    <View style={[styles.swatch, { backgroundColor: thread.hex }]} />
                    <View style={styles.threadInfo}><Text style={styles.threadCode}>{thread.brand} {thread.code}</Text>
                        {thread.name ? <Text style={styles.threadName}>{thread.name}</Text> : null}</View>
                    <Text style={styles.hex}>{thread.hex.toUpperCase()}</Text>
                </View>)}
                <TouchableOpacity style={[styles.saveButton, (savedId || saving) && styles.disabled]} onPress={save}
                    disabled={Boolean(savedId) || saving} accessibilityRole="button">
                    <Ionicons name={savedId ? 'heart' : 'heart-outline'} size={19} color="#fff" />
                    <Text style={styles.primaryText}>{savedId ? t.saved : t.save}</Text>
                </TouchableOpacity>
            </View> : null}

            <View style={styles.card}>
                <Text style={styles.sectionTitle}>{t.favorites}</Text>
                {!favorites.length ? <Text style={styles.help}>{t.emptyFavorites}</Text> : favorites.map(item =>
                    <View key={item.id} style={styles.favoriteRow}>
                        <TouchableOpacity style={styles.favoriteOpen} onPress={() => { setThreads(item.threads); setPaletteLabel(item.label); setSavedId(item.id); }} accessibilityRole="button">
                            <Text style={styles.favoriteTitle}>{item.label}</Text>
                            <ColorStrip threads={item.threads} compact />
                            <Text style={styles.favoriteAction}>{t.load}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => setPaletteToDelete(item)} accessibilityRole="button" accessibilityLabel={`${t.remove}: ${item.label}`} style={styles.deleteButton}>
                            <Ionicons name="trash-outline" size={19} color="#9b6b6d" />
                        </TouchableOpacity>
                    </View>)}
            </View>
        </ScrollView>
        <Modal visible={Boolean(paletteToDelete)} transparent animationType="fade"
            onRequestClose={() => { if (!deleting) setPaletteToDelete(null); }}>
            <View style={styles.modalOverlay}>
                <Pressable style={StyleSheet.absoluteFillObject} onPress={() => { if (!deleting) setPaletteToDelete(null); }}
                    accessibilityRole="button" accessibilityLabel={t.cancel} />
                <View style={styles.deleteModal} accessibilityViewIsModal>
                    <View style={styles.modalIcon}><Ionicons name="trash-outline" size={24} color={ACCENT} /></View>
                    <Text style={styles.modalTitle} accessibilityRole="header">{t.deleteTitle}</Text>
                    <Text style={styles.modalQuestion}>{t.deleteQuestion}</Text>
                    {paletteToDelete ? <View style={styles.modalPreview}>
                        <Text style={styles.modalPaletteName} numberOfLines={1}>{paletteToDelete.label}</Text>
                        <ColorStrip threads={paletteToDelete.threads} compact />
                    </View> : null}
                    <View style={styles.modalActions}>
                        <TouchableOpacity style={styles.modalCancel} onPress={() => setPaletteToDelete(null)}
                            disabled={deleting} accessibilityRole="button">
                            <Text style={styles.modalCancelText}>{t.cancel}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.modalDelete, deleting && styles.disabled]} onPress={confirmDelete}
                            disabled={deleting} accessibilityRole="button">
                            {deleting ? <ActivityIndicator size="small" color="#fff" /> : <Text style={styles.primaryText}>{t.remove}</Text>}
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
        {mode === 'photo' && photoHtml ? <WebView style={styles.hiddenWebView} source={{ html: photoHtml }}
            originWhitelist={['*']} javaScriptEnabled onError={error => {
                console.error('Photo WebView failed', error.nativeEvent);
                setPhotoBusy(false);
                setPhotoHtml(null);
                Alert.alert(t.title, t.photoError);
            }} onMessage={event => {
                try {
                    const message = JSON.parse(event.nativeEvent.data);
                    if (!Array.isArray(message.colors) || !message.colors.length) throw new Error(message.error || 'No colors');
                    setPhotoColors(message.colors);
                } catch (error) { console.error('Photo color extraction failed', error); Alert.alert(t.title, t.photoError); }
                finally { setPhotoBusy(false); setPhotoHtml(null); }
            }} /> : null}
    </View>;
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#faf7f3' },
    content: { padding: 18, gap: 14 },
    card: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#eee3dc', borderRadius: 20, padding: 18, gap: 14 },
    sectionTitle: { fontFamily: fonts.bold, fontSize: 17, color: '#30201c' },
    fieldLabel: { fontFamily: fonts.medium, fontSize: 13, color: '#49332b' },
    options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    modeRows: { gap: 8 },
    modeRow: { flexDirection: 'row', gap: 8 },
    modeChip: { flex: 1, alignItems: 'center', paddingHorizontal: 6 },
    modeChipText: { textAlign: 'center' },
    chip: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: '#eedce3', backgroundColor: '#fbf2f5' },
    countChip: { minWidth: 42, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 10, borderWidth: 1, borderColor: '#eedce3', backgroundColor: '#fbf2f5' },
    chipActive: { backgroundColor: ACCENT, borderColor: ACCENT },
    chipText: { fontFamily: fonts.medium, fontSize: 12, color: '#765765' },
    chipTextActive: { color: '#fff' },
    switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 1, borderTopColor: '#f1e7e1', paddingTop: 14 },
    switchText: { flex: 1 },
    help: { fontFamily: fonts.regular, fontSize: 11, lineHeight: 17, color: '#86776e' },
    warning: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 18, color: '#b42318', backgroundColor: '#fff1f0', borderWidth: 1, borderColor: '#f4c7c3', borderRadius: 10, padding: 10 },
    photoArea: { gap: 10 },
    photoPreview: { width: '100%', height: 140, borderRadius: 12 },
    secondaryButton: { minHeight: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 11, borderWidth: 1, borderColor: '#dfb8c7', backgroundColor: '#fbf2f5' },
    secondaryText: { fontFamily: fonts.medium, fontSize: 13, color: ACCENT },
    primaryButton: { minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 11, backgroundColor: ACCENT },
    saveButton: { minHeight: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 11, backgroundColor: ACCENT },
    disabled: { opacity: 0.55 },
    primaryText: { fontFamily: fonts.bold, fontSize: 13, color: '#fff' },
    strip: { height: 50, flexDirection: 'row', overflow: 'hidden', borderRadius: 11 },
    compactStrip: { height: 22, borderRadius: 6 },
    stripColor: { flex: 1 },
    threadRow: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 5 },
    swatch: { width: 36, height: 36, borderRadius: 10, borderWidth: 1, borderColor: '#e9ded8' },
    threadInfo: { flex: 1 },
    threadCode: { fontFamily: fonts.bold, fontSize: 14, color: '#30201c' },
    threadName: { fontFamily: fonts.regular, fontSize: 11, color: '#86776e' },
    hex: { fontFamily: fonts.medium, fontSize: 11, color: '#86776e' },
    favoriteRow: { flexDirection: 'row', alignItems: 'center', gap: 10, borderTopWidth: 1, borderTopColor: '#f1e7e1', paddingTop: 12 },
    favoriteOpen: { flex: 1, gap: 6 },
    favoriteTitle: { fontFamily: fonts.medium, fontSize: 13, color: '#49332b' },
    favoriteAction: { fontFamily: fonts.medium, fontSize: 11, color: ACCENT },
    deleteButton: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: '#fbf2f5' },
    modalOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24, backgroundColor: 'rgba(45, 24, 35, 0.48)' },
    deleteModal: { width: '100%', maxWidth: 420, padding: 22, gap: 12, borderRadius: 24, borderWidth: 1, borderColor: '#eee3dc', backgroundColor: '#fff', elevation: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.16, shadowRadius: 18 },
    modalIcon: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fbf0f5' },
    modalTitle: { fontFamily: fonts.bold, fontSize: 18, color: '#30201c' },
    modalQuestion: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 20, color: '#786b65' },
    modalPreview: { padding: 12, gap: 8, borderRadius: 12, borderWidth: 1, borderColor: '#f1e7e1', backgroundColor: '#fdfbf9' },
    modalPaletteName: { fontFamily: fonts.medium, fontSize: 13, color: '#49332b' },
    modalActions: { flexDirection: 'row', gap: 10, marginTop: 6 },
    modalCancel: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 11, borderWidth: 1, borderColor: '#e8d9d0', backgroundColor: '#f4eee9' },
    modalCancelText: { fontFamily: fonts.medium, fontSize: 13, color: '#715c52' },
    modalDelete: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 11, backgroundColor: ACCENT },
    hiddenWebView: { position: 'absolute', width: 1, height: 1, left: -10, bottom: 0, opacity: 0 },
});
