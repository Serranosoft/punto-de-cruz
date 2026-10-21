import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_BOOK_SORT, isBookSortOrder, sortPatternBooks } from './pattern-books-sort';
import { bookSortPreferences } from './pattern-books-sort-preference';

export function usePatternBookSort(books, statuses, locale) {
    const [sortOrder, setSortOrder] = useState(DEFAULT_BOOK_SORT);
    const changed = useRef(false);
    useEffect(() => {
        let active = true;
        bookSortPreferences.read().then(order => {
            if (active && !changed.current) setSortOrder(order);
        }).catch(error => console.warn('[pattern-books] Could not read sort preference', error));
        return () => { active = false; };
    }, []);
    const selectSortOrder = useCallback(order => {
        if (!isBookSortOrder(order)) return;
        changed.current = true;
        setSortOrder(order);
        bookSortPreferences.save(order).catch(error => console.warn('[pattern-books] Could not save sort preference', error));
    }, []);
    const sortedBooks = useMemo(() => sortPatternBooks(books, sortOrder, statuses, locale), [books, sortOrder, statuses, locale]);
    return { sortedBooks, sortOrder, selectSortOrder };
}
