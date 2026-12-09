import { fonts } from "../../src/utils/fonts";
import { useState, useMemo, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useContext } from 'react';
import { LangContext } from '../../src/utils/LangContext';
import { AchievementsContext } from '../../src/utils/AchievementsContext';
import { DMC_COLORS } from '../../src/utils/dmc';
import { BRANDS, getBrandThreads, threadKey } from '../../src/utils/thread-catalog';
import { changeThreadQuantity, loadThreadStash, toggleThreadShopping } from '../../src/utils/thread-stash';
import { threadCopy } from '../../src/utils/thread-converter-copy';
import { recordEvent } from '../../src/utils/usage-events';

const catalog = BRANDS.flatMap(brand => getBrandThreads(brand));
const catalogKeys = new Set(catalog.map(item => threadKey(item.brand, item.code)));
const threads = [...catalog, ...DMC_COLORS.map(item => ({ ...item, brand: 'DMC', code: item.code.toUpperCase() }))
    .filter(item => !catalogKeys.has(threadKey(item.brand, item.code)))];

export default function Stash() {
    const insets = useSafeAreaInsets();
    const { language } = useContext(LangContext);
    const t = threadCopy(language.locale);
    const { unlockAchievement } = useContext(AchievementsContext);
    const [activeTab, setActiveTab] = useState('Hilos');
    const [brandFilter, setBrandFilter] = useState('DMC');
    const [searchQuery, setSearchQuery] = useState('');

    const [inventory, setInventory] = useState({});
    const [shoppingList, setShoppingList] = useState({});

    const loadData = async () => {
        try {
            const state = await loadThreadStash();
            setInventory(state.inventory);
            setShoppingList(state.shopping);
        } catch (e) {
            console.error("Error cargando inventario", e);
        }
    };

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [])
    );

    const updateInventory = async (item, increment) => {
        recordEvent('ui_action', { screen: 'alijo', action: increment > 0 ? 'inventory_add' : 'inventory_remove' });
        try {
            const state = await changeThreadQuantity(item.brand, item.code, increment);
            setInventory(state.inventory);

        // Logro Coleccionista
            if (Object.keys(state.inventory).filter(k => state.inventory[k] > 0).length >= 20) unlockAchievement('coleccionista');
        } catch (e) { console.error('Error guardando inventario', e); Alert.alert(language.t('_stashTitle'), t.saveError); }
    };

    const toggleShoppingList = async (item) => {
        const key = threadKey(item.brand, item.code);
        recordEvent('ui_action', { screen: 'alijo', action: shoppingList[key] ? 'shopping_remove' : 'shopping_add' });
        try {
            const state = await toggleThreadShopping(item.brand, item.code);
            setShoppingList(state.shopping);
        } catch (e) { console.error('Error guardando compras', e); Alert.alert(language.t('_stashTitle'), t.saveError); }
    };

    // Filter Logic
    const filteredThreads = useMemo(() => {
        let list = threads;
        list = list.filter(item => brandFilter === 'Todas' || item.brand === brandFilter);
        if (searchQuery) {
            list = list.filter(item =>
                item.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.brand.toLowerCase().includes(searchQuery.toLowerCase())
            );
        }
        if (activeTab === 'Compra') {
            list = list.filter(item => shoppingList[threadKey(item.brand, item.code)]);
        }
        return list;
    }, [searchQuery, activeTab, shoppingList, brandFilter]);

    useEffect(() => {
        if (!searchQuery.trim()) return;
        const timer = setTimeout(() => recordEvent('search_used', {
            screen: 'alijo',
            result_count: filteredThreads.length,
        }), 800);
        return () => clearTimeout(timer);
    }, [searchQuery, filteredThreads.length]);

    const renderThreadItem = ({ item }) => {
        const key = threadKey(item.brand, item.code);
        const qty = inventory[key] || 0;
        const isShopping = shoppingList[key] || false;

        return (
            <View style={styles.threadCard}>
                <View style={styles.threadInfo}>
                    <View style={[styles.colorSwatch, { backgroundColor: item.hex || '#f0e9e3', borderWidth: 1, borderColor: '#ddd' }]} />
                    <View>
                        <Text style={styles.threadCode}>{item.brand} {item.code}</Text>
                        {item.name ? <Text style={styles.threadName}>{item.name}</Text> : null}
                    </View>
                </View>

                <View style={styles.threadControls}>
                    <TouchableOpacity
                        style={[styles.shoppingBtn, isShopping && styles.shoppingBtnActive]}
                        onPress={() => toggleShoppingList(item)}
                    >
                        <Feather name="shopping-cart" size={16} color={isShopping ? "#fff" : "#888"} />
                    </TouchableOpacity>

                    <View style={styles.stepper}>
                        <TouchableOpacity style={styles.stepBtn} onPress={() => updateInventory(item, -1)}>
                            <Feather name="minus" size={16} color="#d35400" />
                        </TouchableOpacity>
                        <Text style={styles.stepVal}>{qty}</Text>
                        <TouchableOpacity style={styles.stepBtn} onPress={() => updateInventory(item, 1)}>
                            <Feather name="plus" size={16} color="#d35400" />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
            <View style={[styles.header, { paddingTop: insets.top + 2 }]}>
                <Text style={styles.headerTitle}>{language.t('_stashTitle')}</Text>

                {/* Custom Tabs */}
                <View style={styles.tabContainer}>
                    {[
                        { id: 'Hilos', label: language.t('_stashTabThreads') },
                        { id: 'Compra', label: language.t('_stashTabShopping') }
                    ].map(tab => (
                        <TouchableOpacity
                            key={tab.id}
                            style={[styles.tabBtn, activeTab === tab.id && styles.tabBtnActive]}
                            onPress={() => { recordEvent('ui_action', { screen: 'alijo', action: tab.id === 'Compra' ? 'shopping_tab' : 'threads_tab' }); setActiveTab(tab.id); setBrandFilter(tab.id === 'Compra' ? 'Todas' : 'DMC'); setSearchQuery(''); }}
                        >
                            <Text style={[styles.tabText, activeTab === tab.id && styles.tabTextActive]}>{tab.label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.brandFilters}>
                    {['Todas', ...BRANDS].map(option => <TouchableOpacity key={option} style={[styles.brandFilter, option === brandFilter && styles.brandFilterActive]} onPress={() => setBrandFilter(option)}>
                        <Text style={[styles.brandFilterText, option === brandFilter && styles.brandFilterTextActive]}>{option === 'Todas' && !language.locale?.startsWith('es') ? 'All' : option}</Text>
                    </TouchableOpacity>)}
                </View>

                {/* Search Bar (Only for Hilos/Compra) */}
                {activeTab !== 'Patrones' && (
                    <View style={styles.searchBar}>
                        <Feather name="search" size={18} color="#888" style={styles.searchIcon} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder={language.t('_stashSearchPlaceholder')}
                            placeholderTextColor="#aaa"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                        />
                    </View>
                )}
            </View>

            {/* List Content */}
            <FlatList
                data={filteredThreads}
                keyExtractor={(item) => threadKey(item.brand, item.code)}
                renderItem={renderThreadItem}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Feather name={activeTab === 'Compra' ? "shopping-bag" : "box"} size={48} color="#ddd" />
                        <Text style={styles.emptyText}>
                            {activeTab === 'Compra' ? language.t('_stashEmptyShopping') : language.t('_stashEmptyThreads')}
                        </Text>
                    </View>
                }
            />
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa'
    },
    header: {
        paddingHorizontal: 20,
        backgroundColor: '#fff',
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f1f1',
        zIndex: 10,
    },
    headerTitle: {
        fontFamily: fonts.bold,
        fontSize: 24,
        color: '#111',
        marginBottom: 16,
    },
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#f0f0f0',
        borderRadius: 12,
        padding: 4,
        marginBottom: 16,
    },
    tabBtn: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 8,
    },
    tabBtnActive: {
        backgroundColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
    },
    tabText: {
        fontFamily: fonts.medium,
        fontSize: 13,
        color: '#666',
    },
    tabTextActive: {
        color: '#111',
        fontFamily: fonts.bold,
    },
    brandFilters: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
    brandFilter: { backgroundColor: '#f3f0ed', borderRadius: 16, paddingHorizontal: 10, paddingVertical: 6 },
    brandFilterActive: { backgroundColor: '#d35400' },
    brandFilterText: { fontFamily: fonts.medium, fontSize: 11, color: '#666' },
    brandFilterTextActive: { color: '#fff' },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f5f6f8',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 44,
        borderWidth: 1,
        borderColor: '#e1e3e8',
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontFamily: fonts.regular,
        fontSize: 14,
        color: '#333',
        height: '100%',
    },
    listContent: {
        padding: 20,
        paddingBottom: 40,
        gap: 12,
    },
    threadCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#fff',
        padding: 12,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 1,
    },
    threadInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    colorSwatch: {
        width: 32,
        height: 32,
        borderRadius: 16,
        marginRight: 12,
    },
    threadCode: {
        fontFamily: fonts.bold,
        fontSize: 15,
        color: '#222',
    },
    threadName: {
        fontFamily: fonts.regular,
        fontSize: 12,
        color: '#777',
    },
    threadControls: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    shoppingBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#f0f0f0',
        alignItems: 'center',
        justifyContent: 'center',
    },
    shoppingBtnActive: {
        backgroundColor: '#fae5d3',
    },
    stepper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fae5d3',
        borderRadius: 20,
        paddingHorizontal: 4,
        paddingVertical: 4,
    },
    stepBtn: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    stepVal: {
        fontFamily: fonts.bold,
        fontSize: 14,
        color: '#d35400',
        width: 28,
        textAlign: 'center',
    },
    emptyContainer: {
        padding: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 40,
    },
    emptyText: {
        fontFamily: fonts.medium,
        fontSize: 14,
        color: '#999',
        textAlign: 'center',
        marginTop: 16,
    }
});
