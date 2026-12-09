const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { transformSync } = require('@babel/core');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

function load(file, mocks = {}) {
    const filename = path.resolve(__dirname, '..', file);
    const { code } = transformSync(fs.readFileSync(filename, 'utf8'), { filename, configFile: false, babelrc: false,
        plugins: [['@babel/plugin-transform-react-jsx', { runtime: 'automatic' }], '@babel/plugin-transform-modules-commonjs'] });
    const module = { exports: {} };
    new Function('require', 'module', 'exports', code)(name => {
        if (Object.hasOwn(mocks, name)) return mocks[name];
        if (name.startsWith('.')) throw new Error(`Missing mock ${name}`);
        return require(name);
    }, module, module.exports);
    return module.exports;
}
const access = load('src/utils/pattern-book-access.js', {
    '@react-native-async-storage/async-storage': {}, './pattern-books-config': { patternBooksEndpoint: 'https://example.com/books' },
});
const sorts = load('src/utils/pattern-books-sort.js', { './pattern-book-access': access });
const preferences = load('src/utils/pattern-books-sort-preference.js', {
    '@react-native-async-storage/async-storage': {}, './pattern-books-sort': sorts,
});
const copy = load('src/utils/pattern-books-copy.js');
const search = load('src/utils/pattern-books-search.js');
const books = [
    { id: '1', importId: 'first', title: 'Árbol 10', publishedAt: '2026-10-15T10:00:00Z', pageCount: 5 },
    { id: '2', importId: 'second', title: 'Árbol 2', publishedAt: '2026-10-01T10:00:00Z', pageCount: 25 },
    { id: '3', importId: 'third', title: 'Zebra', publishedAt: '2026-10-10T10:00:00Z', pageCount: 10 },
];
const ids = items => items.map(book => book.id);

test('book search ignores accents, case and extra spaces while preserving the chosen order', () => {
    const ordered = sorts.sortPatternBooks(books, 'title', {}, 'es');
    assert.deepEqual(ids(search.filterPatternBooks(ordered, '  ARBOL  ')), ['2', '1']);
    assert.deepEqual(ids(search.filterPatternBooks(ordered, 'árbol 10')), ['1']);
    assert.deepEqual(ids(search.filterPatternBooks(ordered, 'zEbRa')), ['3']);
    assert.deepEqual(ids(search.filterPatternBooks(ordered, 'inexistente')), []);
    assert.equal(search.filterPatternBooks(ordered, '   '), ordered);
});

test('all six orders, real publication dates, natural titles, stable ties and no mutation', () => {
    const snapshot = structuredClone(books);
    assert.deepEqual(ids(sorts.sortPatternBooks(books)), ['1', '3', '2']);
    assert.deepEqual(ids(sorts.sortPatternBooks(books, 'oldest')), ['2', '3', '1']);
    assert.deepEqual(ids(sorts.sortPatternBooks(books, 'longest')), ['2', '3', '1']);
    assert.deepEqual(ids(sorts.sortPatternBooks(books, 'shortest')), ['1', '3', '2']);
    assert.deepEqual(ids(sorts.sortPatternBooks(books, 'title', {}, 'es')), ['2', '1', '3']);
    const statuses = { [access.bookAccessKey(books[1])]: { isActive: true } };
    assert.deepEqual(ids(sorts.sortPatternBooks(books, 'unlocked', statuses)), ['2', '1', '3']);
    statuses[access.bookAccessKey(books[1])].isActive = false;
    assert.deepEqual(ids(sorts.sortPatternBooks(books, 'unlocked', statuses)), ['1', '3', '2']);
    assert.deepEqual(books, snapshot);
    assert.equal(sorts.sortPatternBooks(books)[0], books[0]);
    assert.deepEqual(sorts.sortPatternBooks([], 'unlocked'), []);
    assert.deepEqual(ids(sorts.sortPatternBooks(books, 'unknown')), ['1', '3', '2']);
    const ties = [books[1], { ...books[1], id: '10' }];
    assert.deepEqual(ids(sorts.sortPatternBooks(ties, 'longest')), ['10', '2']);
});

test('legacy and mixed cached catalogs, large numeric IDs and invalid dates', () => {
    const old = books.map(({ publishedAt, ...book }) => book);
    assert.deepEqual(ids(sorts.sortPatternBooks(old)), ['3', '2', '1']);
    assert.deepEqual(ids(sorts.sortPatternBooks(old, 'oldest')), ['1', '2', '3']);
    const mixed = [books[0], { ...books[1], publishedAt: 'invalid' }, books[2]];
    assert.deepEqual(ids(sorts.sortPatternBooks(mixed)), ['3', '2', '1']);
    const huge = ['9007199254740992', '9007199254740993'].map(id => ({ ...old[0], id }));
    assert.deepEqual(ids(sorts.sortPatternBooks(huge)), ['9007199254740993', '9007199254740992']);
    assert.doesNotThrow(() => sorts.sortPatternBooks(books, 'title', {}, 'invalid_locale'));
});

test('preference restores across sessions and rejects invalid stored/selected values', async () => {
    const data = new Map();
    const storage = { getItem: async key => data.get(key) ?? null, setItem: async (key, value) => data.set(key, value) };
    const first = preferences.createBookSortPreferences(storage);
    assert.equal(await first.read(), 'newest');
    await first.save('unlocked');
    assert.equal(await preferences.createBookSortPreferences(storage).read(), 'unlocked');
    data.set(preferences.BOOK_SORT_STORAGE_KEY, 'corrupt');
    assert.equal(await preferences.createBookSortPreferences(storage).read(), 'newest');
    await assert.rejects(first.save('invalid'));
    assert.equal(data.get(preferences.BOOK_SORT_STORAGE_KEY), 'corrupt');
});

test('selection wins over a slow read; rapid writes are serialized and recover from failure', async () => {
    let finishRead;
    const written = [];
    const preference = preferences.createBookSortPreferences({ getItem: () => new Promise(resolve => { finishRead = resolve; }),
        setItem: async (_, value) => written.push(value) });
    const reading = preference.read();
    await new Promise(resolve => setImmediate(resolve));
    await preference.save('longest');
    finishRead('oldest');
    assert.equal(await reading, 'longest');
    let finishFirstWrite;
    const ordered = [];
    const serial = preferences.createBookSortPreferences({ getItem: async () => null, setItem: async (_, value) => {
        ordered.push(value);
        if (value === 'oldest') await new Promise(resolve => { finishFirstWrite = resolve; });
    } });
    const first = serial.save('oldest');
    const last = serial.save('shortest');
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(ordered, ['oldest']);
    finishFirstWrite();
    await Promise.all([first, last]);
    assert.deepEqual(ordered, ['oldest', 'shortest']);
    let fail = true;
    const retry = preferences.createBookSortPreferences({ getItem: async () => null, setItem: async () => { if (fail) throw new Error('Disk full'); } });
    await assert.rejects(retry.save('oldest'));
    fail = false;
    await retry.save('title');
    assert.equal(await retry.read(), 'title');
});

test('picker opens, exposes checked options, selects an order and closes', () => {
    const actions = [];
    let visible = false;
    const text = copy.getPatternBooksCopy('es');
    const native = tag => ({ children }) => React.createElement(tag, null, children);
    const Picker = load('src/components/PatternBookSortPicker.js', {
        react: { ...React, useState: () => [visible, value => { visible = value; }] },
        'react-native': { View: native('div'), Text: native('span'), ScrollView: native('div'),
            Modal: props => props.visible ? React.createElement('section', null, props.children) : null,
            Pressable: props => { actions.push(props); return React.createElement('button'); },
            TouchableOpacity: props => { actions.push(props); return React.createElement('button', null, props.children); },
            StyleSheet: { create: value => value, absoluteFillObject: {} } },
        '@expo/vector-icons': { Ionicons: () => null },
        'react-native-safe-area-context': { useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) },
        '../utils/fonts': { fonts: {} }, '../utils/pattern-books-sort': sorts,
    }).default;
    let selected;
    const render = () => { actions.length = 0; return renderToStaticMarkup(React.createElement(Picker, { value: 'newest', onChange: value => { selected = value; }, copy: text })); };
    render();
    assert.equal(actions.length, 1);
    assert.equal(actions[0].accessibilityLabel, 'Ordenar por: Más recientes');
    actions[0].onPress();
    const open = render();
    const radios = actions.filter(action => action.accessibilityRole === 'radio');
    assert.equal(radios.length, 6);
    assert.equal(radios[0].accessibilityState.checked, true);
    for (const option of sorts.BOOK_SORT_OPTIONS) assert.ok(open.includes(text[option.label]));
    radios[4].onPress();
    assert.equal(selected, 'unlocked');
    assert.equal(visible, false);
    render();
    assert.equal(actions.length, 1);
    for (const language of ['es', 'en']) for (const option of sorts.BOOK_SORT_OPTIONS) assert.ok(copy.getPatternBooksCopy(language)[option.label]);
});

test('collection displays sorted books, updates on access changes and scrolls to the top on selection', () => {
    let order = 'unlocked';
    let displayed;
    let picker;
    let scrolled = false;
    let navigated;
    let searchInput;
    let searchText = '';
    const events = [];
    const entries = books.map(book => ({ ...book, coverUrl: 'https://example.com/cover.jpg', images: [{ url: 'https://example.com/page.jpg' }] }));
    const statuses = { [access.bookAccessKey(entries[1])]: { isActive: true } };
    const useSort = load('src/utils/use-pattern-book-sort.js', {
        react: { useState: () => [order, value => { order = value; }], useEffect() {}, useRef: () => ({ current: false }),
            useMemo: run => run(), useCallback: run => run },
        './pattern-books-sort': sorts, './pattern-books-sort-preference': { bookSortPreferences: { save: async () => {} } },
    });
    const native = tag => ({ children }) => React.createElement(tag, null, children);
    const Screen = load('app/pattern-books.js', {
        react: { ...React, useState: () => [searchText, value => { searchText = value; }] },
        '../src/utils/fonts': { fonts: {} },
        'react-native': { View: native('div'), Text: native('span'), TextInput: props => { searchInput = props; return React.createElement('input'); }, TouchableOpacity: native('button'), ActivityIndicator: () => null, Platform: { OS: 'android' },
            StyleSheet: { create: value => value }, FlatList: props => {
                displayed = props.data;
                props.ref.current = { scrollToOffset: options => { scrolled = options.offset === 0; } };
                return React.createElement('div', null, props.data.length ? props.data.map(item => React.createElement(React.Fragment, { key: item.id }, props.renderItem({ item }))) : props.ListEmptyComponent);
            } },
        'expo-image': { Image: () => null }, '@expo/vector-icons': { Ionicons: () => null, Feather: () => null },
        'expo-router': { Stack: { Screen: () => null }, useRouter: () => ({ push: value => { navigated = value; } }) },
        'react-native-safe-area-context': { useSafeAreaInsets: () => ({ bottom: 0 }) },
        '../src/utils/LangContext': { LangContext: React.createContext({ language: { locale: 'es' } }) },
        '../src/utils/pattern-books': { usePatternBooks: () => ({ books: entries, loading: false, error: false, refresh() {} }) },
        '../src/utils/pattern-books-copy': copy, '../src/utils/pattern-book-access': access,
        '../src/utils/use-pattern-book-access': { usePatternBookAccess: () => ({ statuses }) },
        '../src/utils/use-pattern-book-sort': useSort,
        '../src/utils/pattern-books-search': search,
        '../src/utils/usage-events': { recordEvent: (...args) => events.push(args) },
        '../src/components/PatternBookSortPicker': { __esModule: true, default: props => { picker = props; return null; } },
    }).default;
    renderToStaticMarkup(React.createElement(Screen));
    assert.deepEqual(ids(displayed), ['2', '1', '3']);
    statuses[access.bookAccessKey(entries[1])].isActive = false;
    renderToStaticMarkup(React.createElement(Screen));
    assert.deepEqual(ids(displayed), ['1', '3', '2']);
    picker.onChange('oldest');
    assert.equal(scrolled, true);
    assert.deepEqual(events, [['ui_action', { screen: 'libros_de_patrones', action: 'sort_change' }]]);
    renderToStaticMarkup(React.createElement(Screen));
    assert.deepEqual(ids(displayed), ['2', '3', '1']);
    assert.equal(navigated, undefined, 'Sorting must not navigate away from the collection');
    searchInput.onChangeText('  ARBOL ');
    renderToStaticMarkup(React.createElement(Screen));
    assert.deepEqual(ids(displayed), ['2', '1']);
    searchInput.onChangeText('none');
    const emptySearch = renderToStaticMarkup(React.createElement(Screen));
    assert.deepEqual(displayed, []);
    assert.ok(emptySearch.includes(copy.getPatternBooksCopy('es').noSearchResults));
    searchInput.onChangeText('');
    renderToStaticMarkup(React.createElement(Screen));
    assert.deepEqual(ids(displayed), ['2', '3', '1']);
});
