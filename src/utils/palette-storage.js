import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'saved_thread_palettes_v1';
let pending = Promise.resolve();
function queue(work) {
    const operation = pending.then(work);
    pending = operation.catch(() => {});
    return operation;
}

async function read() {
    try {
        const value = JSON.parse((await AsyncStorage.getItem(KEY)) || '[]');
        return Array.isArray(value) ? value.filter(item => item && typeof item.id === 'string' && Array.isArray(item.threads)) : [];
    } catch { return []; }
}

export function loadPalettes() { return queue(read); }

export function savePalette(palette) {
    return queue(async () => {
        const list = await read();
        const next = [palette, ...list.filter(item => item.id !== palette.id)];
        await AsyncStorage.setItem(KEY, JSON.stringify(next));
        return next;
    });
}

export function deletePalette(id) {
    return queue(async () => {
        const next = (await read()).filter(item => item.id !== id);
        await AsyncStorage.setItem(KEY, JSON.stringify(next));
        return next;
    });
}
