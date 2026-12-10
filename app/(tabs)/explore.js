import { fonts } from "../../src/utils/fonts";
import { useState, useMemo, useCallback, useContext, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, TouchableOpacity, Platform } from 'react-native';
import { Image } from 'expo-image';
import { Feather } from '@expo/vector-icons';
import { LangContext } from '../../src/utils/LangContext';
import { content } from '../../src/utils/data';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AdBanner from '../../src/components/AdBanner';
import { getPatternBooksCopy } from '../../src/utils/pattern-books-copy';
import { recordEvent } from '../../src/utils/usage-events';

const PatternCard = React.memo(({ item, onPress }) => {
    // Use the pattern's difficulty when available; otherwise estimate from tutorial steps.
    const { language } = useContext(LangContext);
    const difficultyLevel = item.difficulty ?? (item.steps > 8 ? 'hard' : item.steps > 5 ? 'medium' : 'easy');
    let difficulty = language.t('_difficultyEasy');
    let badgeColor = "#2ecc71";
    if (difficultyLevel === 'medium') {
        difficulty = language.t('_difficultyMedium');
        badgeColor = "#f39c12";
    } else if (difficultyLevel === 'hard') {
        difficulty = language.t('_difficultyHard');
        badgeColor = "#e74c3c";
    }

    return (
        <TouchableOpacity style={styles.cardContainer} onPress={() => onPress(item)} activeOpacity={0.8}>
            <Image
                source={item.image}
                style={styles.cardImage}
                contentFit="cover"
                transition={200}
            />
            {item.isNew && (
                <View style={styles.cardNewBadge}>
                    <Text style={styles.cardNewBadgeText}>{language.t("_labelNew")}</Text>
                </View>
            )}
            <View style={styles.cardInfo}>
                <Text style={styles.cardTitle} numberOfLines={1}>{item.name}</Text>
                <View style={styles.badgeRow}>
                    <View style={[styles.badge, { backgroundColor: badgeColor }]}>
                        <Text style={styles.badgeText}>{difficulty}</Text>
                    </View>
                    <Text style={styles.stepsText}>{item.steps} {language.t('_labelSteps')}</Text>
                </View>
            </View>
        </TouchableOpacity>
    );
});

const ALL_CATEGORY = 'all_patterns';
const FEATURED_CATEGORY_ORDER = ['Navidad', 'Conjuntos', 'Marcapaginas'];

export default function Explore() {
    const insets = useSafeAreaInsets();
    const { language } = useContext(LangContext);

    const router = useRouter();
    const { category } = useLocalSearchParams();
    const requestedCategory = Array.isArray(category) ? category[0] : category;
    const categoryListRef = useRef(null);
    const booksCopy = getPatternBooksCopy(language.locale);

    const allCategories = useMemo(() => content(language), [language, language.locale]);
    const [searchQuery, setSearchQuery] = useState("");
    const [showFilters, setShowFilters] = useState(true);
    const [activeCategory, setActiveCategory] = useState(() =>
        allCategories.some(item => item.fetch === requestedCategory) ? requestedCategory : ALL_CATEGORY
    );

    useEffect(() => {
        if (!requestedCategory) return;

        setActiveCategory(allCategories.some(item => item.fetch === requestedCategory) ? requestedCategory : ALL_CATEGORY);
        setShowFilters(true);
        setSearchQuery('');
        router.setParams({ category: undefined });
    }, [requestedCategory, allCategories, router]);

    const toggleFilters = () => {
        if (showFilters) setActiveCategory(ALL_CATEGORY);
        setShowFilters(!showFilters);
    };

    const filterButtonLabel = language.locale?.startsWith('es')
        ? (showFilters ? 'Ocultar filtros' : 'Mostrar filtros')
        : (showFilters ? 'Hide filters' : 'Show filters');

    // Flatten all patterns
    const allPatterns = useMemo(() => {
        let patterns = [];
        allCategories.forEach(cat => {
            cat.subcategories.forEach(sub => {
                patterns.push({
                    ...sub,
                    parentCategory: cat.name,
                    parentCategoryFetch: cat.fetch
                });
            });
        });
        return patterns;
    }, [allCategories]);

    // categories for pills
    const pillCategories = useMemo(() => {
        const orderedCategories = [...allCategories].sort((a, b) => {
            const aIndex = FEATURED_CATEGORY_ORDER.indexOf(a.fetch);
            const bIndex = FEATURED_CATEGORY_ORDER.indexOf(b.fetch);
            const aOrder = aIndex === -1 ? FEATURED_CATEGORY_ORDER.length : aIndex;
            const bOrder = bIndex === -1 ? FEATURED_CATEGORY_ORDER.length : bIndex;
            return aOrder - bOrder;
        });

        return [
            { id: ALL_CATEGORY, name: language.t("_labelAll"), isNew: false },
            ...orderedCategories.map(c => ({ id: c.fetch, name: c.name, isNew: c.isNew }))
        ];
    }, [allCategories, language, language.locale]);

    const scrollToActiveCategory = useCallback(() => {
        const index = pillCategories.findIndex(item => item.id === activeCategory);
        if (index >= 0) {
            categoryListRef.current?.scrollToIndex({ index, animated: true, viewPosition: 0.5 });
        }
    }, [activeCategory, pillCategories]);

    useEffect(scrollToActiveCategory, [scrollToActiveCategory]);

    useEffect(() => {
        if (activeCategory !== ALL_CATEGORY && allCategories.some(item => item.fetch === activeCategory)) {
            recordEvent('category_view', { category_id: activeCategory });
        }
    }, [activeCategory, allCategories]);

    // Filter logic
    const filteredPatterns = useMemo(() => {
        let result = allPatterns;

        if (activeCategory !== ALL_CATEGORY) {
            result = result.filter(p => p.parentCategoryFetch === activeCategory);
        }

        if (searchQuery.trim().length > 0) {
            const lowerQuery = searchQuery.toLowerCase();
            result = result.filter(p =>
                p.name.toLowerCase().includes(lowerQuery) ||
                p.parentCategory.toLowerCase().includes(lowerQuery)
            );
        }

        if (activeCategory === ALL_CATEGORY) {
            result = [
                ...result.filter(p => p.isNew),
                ...result.filter(p => !p.isNew),
            ];
        }

        return result;
    }, [allPatterns, activeCategory, searchQuery]);

    const listRows = useMemo(() => {
        const rows = [];
        for (let index = 0; index < filteredPatterns.length; index += 2) {
            const rowNumber = index / 2 + 1;
            rows.push({ type: 'patterns', key: `patterns-${rowNumber}`, patterns: filteredPatterns.slice(index, index + 2) });
            if (rowNumber % 3 === 0) {
                rows.push({ type: 'ad', key: `ad-${rowNumber / 3}` });
            }
        }
        return rows;
    }, [filteredPatterns]);

    useEffect(() => {
        if (!searchQuery.trim()) return;
        const timer = setTimeout(() => recordEvent('search_used', {
            screen: 'explorar',
            result_count: filteredPatterns.length,
        }), 800);
        return () => clearTimeout(timer);
    }, [searchQuery, filteredPatterns.length]);

    const handlePressItem = useCallback((item) => {
        recordEvent('pattern_open', { source: 'explorar', category_id: item.parentCategoryFetch });
        router.push({
            pathname: "/item",
            params: {
                category: item.parentCategory,
                subcategory: item.name,
                categoryFetch: item.parentCategoryFetch,
                subcategoryFetch: item.fetch,
                steps: item.steps,
                image: item.image
            }
        });
    }, [router]);

    const renderRow = useCallback(({ item }) => {
        if (item.type === 'ad') return <AdBanner placement="explore" embedded />;

        return (
            <View style={styles.rowWrapper}>
                {item.patterns.map(pattern => (
                    <PatternCard
                        key={`${pattern.parentCategoryFetch}-${pattern.fetch}`}
                        item={pattern}
                        onPress={handlePressItem}
                    />
                ))}
            </View>
        );
    }, [handlePressItem]);

    const listEmptyComponent = () => (
        <View style={styles.emptyContainer}>
            <Feather name="search" size={48} color="#ccc" />
            <Text style={styles.emptyTitle}>{language.t('_exploreEmptyTitle')}</Text>
            <Text style={styles.emptySubtitle}>{language.t('_exploreEmptySubtitle')}</Text>
        </View>
    );

    return (
        <View style={styles.container}>
            <View style={[styles.header, { paddingTop: insets.top + 2 }]}>
                <Text style={styles.headerTitle}>{language.t('_exploreTitle')}</Text>
                <View style={styles.searchRow}>
                    <View style={styles.searchBar}>
                        <Feather name="search" size={20} color="#888" style={styles.searchIcon} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder={language.t('_exploreSearchPlaceholder')}
                            placeholderTextColor="#aaa"
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            clearButtonMode="while-editing"
                            accessibilityLabel={language.t('_accessibilitySearch')}
                        />
                        {searchQuery.length > 0 && Platform.OS === 'android' && (
                            <TouchableOpacity onPress={() => setSearchQuery('')}>
                                <Feather name="x-circle" size={20} color="#888" />
                            </TouchableOpacity>
                        )}
                    </View>
                    <TouchableOpacity
                        style={[styles.filterButton, showFilters && styles.filterButtonActive]}
                        onPress={toggleFilters}
                        accessibilityRole="button"
                        accessibilityLabel={filterButtonLabel}
                        accessibilityState={{ expanded: showFilters }}
                    >
                        <Feather name="sliders" size={20} color={showFilters ? '#fff' : '#555'} />
                    </TouchableOpacity>
                </View>
            </View>

            {showFilters && <View style={styles.pillsContainer}>
                <FlatList
                    ref={categoryListRef}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    data={pillCategories}
                    keyExtractor={(item) => item.id}
                    extraData={activeCategory + language.locale}
                    contentContainerStyle={styles.pillsScroll}
                    onContentSizeChange={scrollToActiveCategory}
                    onScrollToIndexFailed={({ averageItemLength, index }) => {
                        categoryListRef.current?.scrollToOffset({ offset: averageItemLength * index, animated: true });
                    }}
                    renderItem={({ item }) => {
                        const isActive = activeCategory === item.id;
                        return (
                            <TouchableOpacity
                                style={[styles.pill, isActive && styles.pillActive]}
                                onPress={() => { recordEvent('category_select', { screen: 'explorar', category_id: item.id }); setActiveCategory(item.id); }}
                                accessibilityState={{ selected: isActive }}
                            >
                                <View style={styles.pillContent}>
                                    <Text style={[styles.pillText, isActive && styles.pillTextActive]}>{item.name}</Text>
                                    {item.isNew && (
                                        <View style={styles.newBadgeContainer}>
                                            <Text style={styles.newBadgeText}>{language.t("_labelNew")}</Text>
                                        </View>
                                    )}
                                </View>
                            </TouchableOpacity>
                        );
                    }}
                />
            </View>}

            <View style={styles.booksLinkContainer}>
                <TouchableOpacity
                    style={styles.booksLink}
                    onPress={() => { recordEvent('ui_action', { screen: 'explorar', action: 'open_books' }); router.push('/pattern-books'); }}
                    accessibilityRole="button"
                >
                    <Feather name="book-open" size={22} color="#d35400" />
                    <Text style={styles.booksLinkText}>{booksCopy.title}</Text>
                    <Feather name="chevron-right" size={20} color="#d35400" />
                </TouchableOpacity>
            </View>

            <FlatList
                data={listRows}
                keyExtractor={(item) => item.key}
                renderItem={renderRow}
                contentContainerStyle={styles.gridContent}
                ListEmptyComponent={listEmptyComponent}
                initialNumToRender={5}
                maxToRenderPerBatch={5}
                windowSize={5}
            />

        </View>
    );
}

const styles = StyleSheet.create({
    booksLinkContainer: {
        backgroundColor: '#fff',
        paddingTop: 12,
        paddingBottom: 16,
    },
    booksLink: {
        marginHorizontal: 20,
        minHeight: 56,
        padding: 14,
        borderRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        backgroundColor: '#fcf3e8',
    },
    booksLinkText: {
        flex: 1,
        fontFamily: fonts.bold,
        fontSize: 14,
        color: '#d35400',
    },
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
    searchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    searchBar: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f0f0f0',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 48,
    },
    filterButton: {
        width: 48,
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#f0f0f0',
        borderRadius: 12,
    },
    filterButtonActive: {
        backgroundColor: '#d35400',
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        fontFamily: fonts.regular,
        fontSize: 15,
        color: '#333',
        height: '100%',
    },
    pillsContainer: {
        backgroundColor: '#fff',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f1f1',
    },
    pillsScroll: {
        paddingHorizontal: 20,
        gap: 8,
    },
    pill: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        backgroundColor: '#f0f0f0',
        marginRight: 8,
    },
    pillActive: {
        backgroundColor: '#d35400',
    },
    pillText: {
        fontFamily: fonts.medium,
        fontSize: 14,
        color: '#555',
    },
    pillTextActive: {
        color: '#fff',
    },
    pillContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    newBadgeContainer: {
        backgroundColor: '#e74c3c',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
        marginLeft: 6,
    },
    newBadgeText: {
        color: '#fff',
        fontSize: 8,
        fontFamily: fonts.bold,
        textTransform: 'uppercase',
    },
    gridContent: {
        paddingTop: 16,
        paddingBottom: 40,
    },
    rowWrapper: {
        marginHorizontal: 16,
        justifyContent: 'space-between',
        flexDirection: 'row',
        marginBottom: 16,
    },
    cardContainer: {
        width: '48%',
        backgroundColor: '#fff',
        borderRadius: 16,
        overflow: 'hidden',
        position: 'relative',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    cardImage: {
        width: '100%',
        height: 140,
        backgroundColor: '#e1e1e1',
    },
    cardNewBadge: {
        position: 'absolute',
        top: 10,
        right: 10,
        backgroundColor: '#d35400',
        paddingHorizontal: 9,
        paddingVertical: 5,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#fff',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.18,
        shadowRadius: 3,
    },
    cardNewBadgeText: {
        color: '#fff',
        fontSize: 9,
        fontFamily: fonts.bold,
        textTransform: 'uppercase',
    },
    cardInfo: {
        padding: 12,
    },
    cardTitle: {
        fontFamily: fonts.bold,
        fontSize: 14,
        color: '#222',
        marginBottom: 6,
    },
    badgeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    badge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    badgeText: {
        fontFamily: fonts.bold,
        fontSize: 10,
        color: '#fff',
    },
    stepsText: {
        fontFamily: fonts.regular,
        fontSize: 12,
        color: '#777',
    },
    emptyContainer: {
        padding: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 60,
    },
    emptyTitle: {
        fontFamily: fonts.bold,
        fontSize: 18,
        color: '#333',
        marginTop: 16,
        textAlign: 'center',
    },
    emptySubtitle: {
        fontFamily: fonts.regular,
        fontSize: 14,
        color: '#777',
        textAlign: 'center',
        marginTop: 8,
    }
});
