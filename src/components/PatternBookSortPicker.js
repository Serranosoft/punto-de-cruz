import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts } from '../utils/fonts';
import { BOOK_SORT_OPTIONS } from '../utils/pattern-books-sort';

export default function PatternBookSortPicker({ value, onChange, copy }) {
    const [visible, setVisible] = useState(false);
    const insets = useSafeAreaInsets();
    const selected = BOOK_SORT_OPTIONS.find(option => option.value === value) || BOOK_SORT_OPTIONS[0];
    return (
        <>
            <TouchableOpacity style={styles.trigger} onPress={() => setVisible(true)} activeOpacity={0.75}
                accessibilityRole="button" accessibilityLabel={`${copy.sortBy}: ${copy[selected.label]}`}
                accessibilityHint={copy.sortHint} accessibilityState={{ expanded: visible }}>
                <Ionicons name="swap-vertical-outline" size={20} color="#b44100" />
                <Text style={styles.triggerText}>{copy[selected.label]}</Text>
                <Ionicons name="chevron-down" size={16} color="#b44100" />
            </TouchableOpacity>
            <Modal visible={visible} transparent animationType="fade" onRequestClose={() => setVisible(false)}>
                <View style={styles.overlay}>
                    <Pressable style={StyleSheet.absoluteFillObject} onPress={() => setVisible(false)}
                        accessibilityRole="button" accessibilityLabel={copy.closeSort} />
                    <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 16), marginTop: insets.top + 24 }]}
                        accessibilityViewIsModal>
                        <View style={styles.heading}>
                            <Text style={styles.headingText} accessibilityRole="header">{copy.sortBy}</Text>
                            <TouchableOpacity style={styles.close} onPress={() => setVisible(false)}
                                accessibilityRole="button" accessibilityLabel={copy.closeSort}>
                                <Ionicons name="close" size={24} color="#333" />
                            </TouchableOpacity>
                        </View>
                        <ScrollView contentContainerStyle={styles.options}>
                            {BOOK_SORT_OPTIONS.map(option => {
                                const checked = option.value === value;
                                return (
                                    <TouchableOpacity key={option.value} style={[styles.option, checked && styles.selectedOption]}
                                        accessibilityRole="radio" accessibilityState={{ checked }}
                                        onPress={() => { onChange(option.value); setVisible(false); }}>
                                        <Ionicons name={option.icon} size={22} color={checked ? '#b44100' : '#666'} />
                                        <Text style={[styles.optionText, checked && styles.selectedText]}>{copy[option.label]}</Text>
                                        {checked ? <Ionicons name="checkmark-circle" size={23} color="#b44100" /> : null}
                                    </TouchableOpacity>
                                );
                            })}
                        </ScrollView>
                    </View>
                </View>
            </Modal>
        </>
    );
}

const styles = StyleSheet.create({
    trigger: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e4d5cb', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, flexShrink: 1 },
    triggerText: { fontFamily: fonts.medium, color: '#9a3b08', fontSize: 13, flexShrink: 1 },
    overlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
    sheet: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingTop: 12, flexShrink: 1 },
    heading: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 8 },
    headingText: { fontFamily: fonts.bold, color: '#222', fontSize: 19, flex: 1 },
    close: { minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
    options: { gap: 4 },
    option: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 14, paddingVertical: 14, borderRadius: 12 },
    selectedOption: { backgroundColor: '#fff1e7' },
    optionText: { flex: 1, fontFamily: fonts.regular, color: '#333', fontSize: 15 },
    selectedText: { fontFamily: fonts.medium, color: '#9a3b08' },
});
