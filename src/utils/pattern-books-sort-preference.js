import AsyncStorage from '@react-native-async-storage/async-storage';
import { DEFAULT_BOOK_SORT, isBookSortOrder } from './pattern-books-sort';

export const BOOK_SORT_STORAGE_KEY = 'pattern-books:sort-order:v1';

export function createBookSortPreferences(storage) {
    let memoryOrder;
    let pendingWrite = Promise.resolve();
    return {
        async read() {
            if (memoryOrder !== undefined) return memoryOrder;
            await pendingWrite.catch(() => {});
            const stored = await storage.getItem(BOOK_SORT_STORAGE_KEY);
            // A selection made while storage was loading always takes precedence.
            if (memoryOrder !== undefined) return memoryOrder;
            memoryOrder = isBookSortOrder(stored) ? stored : DEFAULT_BOOK_SORT;
            return memoryOrder;
        },
        save(order) {
            if (!isBookSortOrder(order)) return Promise.reject(new Error('Invalid book sort order'));
            memoryOrder = order;
            pendingWrite = pendingWrite.catch(() => {}).then(() => storage.setItem(BOOK_SORT_STORAGE_KEY, order));
            return pendingWrite;
        },
    };
}

export const bookSortPreferences = createBookSortPreferences(AsyncStorage);
