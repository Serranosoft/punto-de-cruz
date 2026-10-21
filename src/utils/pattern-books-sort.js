import { bookAccessKey } from './pattern-book-access';

export const DEFAULT_BOOK_SORT = 'newest';
export const BOOK_SORT_OPTIONS = [
    { value: 'newest', label: 'sortNewest', icon: 'time-outline' },
    { value: 'oldest', label: 'sortOldest', icon: 'hourglass-outline' },
    { value: 'longest', label: 'sortLongest', icon: 'documents-outline' },
    { value: 'shortest', label: 'sortShortest', icon: 'document-outline' },
    { value: 'unlocked', label: 'sortUnlocked', icon: 'lock-open-outline' },
    { value: 'title', label: 'sortTitle', icon: 'text-outline' },
];

export function isBookSortOrder(value) {
    return BOOK_SORT_OPTIONS.some(option => option.value === value);
}

function compareIds(first, second) {
    const a = String(first);
    const b = String(second);
    if (/^\d+$/.test(a) && /^\d+$/.test(b)) {
        const left = a.replace(/^0+/, '') || '0';
        const right = b.replace(/^0+/, '') || '0';
        return left.length - right.length || (left < right ? -1 : left > right ? 1 : 0);
    }
    return a < b ? -1 : a > b ? 1 : 0;
}

export function sortPatternBooks(books, order = DEFAULT_BOOK_SORT, statuses = {}, locale = 'es') {
    const dates = books.map(book => typeof book.publishedAt === 'string' ? Date.parse(book.publishedAt) : NaN);
    // Older cached catalogs have no dates. Use their creation IDs consistently,
    // rather than mixing timestamps and IDs in a non-transitive comparison.
    const useDates = dates.every(Number.isFinite);
    let compareTitles;
    try { compareTitles = new Intl.Collator(locale, { sensitivity: 'base', numeric: true }).compare; }
    catch { compareTitles = (a, b) => a.localeCompare(b); }
    const oldestFirst = (a, b) => (useDates ? dates[a.index] - dates[b.index] : 0) || compareIds(a.book.id, b.book.id);
    return books.map((book, index) => ({ book, index })).sort((a, b) => {
        let result;
        switch (order) {
            case 'oldest': result = oldestFirst(a, b); break;
            case 'longest': result = b.book.pageCount - a.book.pageCount || oldestFirst(b, a); break;
            case 'shortest': result = a.book.pageCount - b.book.pageCount || oldestFirst(b, a); break;
            case 'unlocked':
                result = Number(Boolean(statuses[bookAccessKey(b.book)]?.isActive)) - Number(Boolean(statuses[bookAccessKey(a.book)]?.isActive)) || oldestFirst(b, a);
                break;
            case 'title': result = compareTitles(a.book.title, b.book.title) || oldestFirst(b, a); break;
            default: result = oldestFirst(b, a);
        }
        return result || a.index - b.index;
    }).map(item => item.book);
}
