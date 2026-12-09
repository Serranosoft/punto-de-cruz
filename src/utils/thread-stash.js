import AsyncStorage from '@react-native-async-storage/async-storage';
import { threadKey } from './thread-catalog';

const INVENTORY = 'stash_inventory';
const SHOPPING = 'stash_shopping';
let pending = Promise.resolve();

function queue(work) {
    const operation = pending.then(work);
    pending = operation.catch(() => {});
    return operation;
}

function normalize(saved) {
    let parsed;
    try { parsed = JSON.parse(saved || '{}'); } catch { parsed = {}; }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    const migrated = {};
    for (const [key, value] of Object.entries(parsed)) {
        const newKey = key.includes(':') ? key : threadKey('DMC', key);
        migrated[newKey] = value;
    }
    return migrated;
}

async function read() {
    const [rawInventory, rawShopping] = await AsyncStorage.multiGet([INVENTORY, SHOPPING]);
    const inventory = normalize(rawInventory[1]);
    const shopping = normalize(rawShopping[1]);
    if (Object.keys(inventory).some(key => !rawInventory[1]?.includes(`"${key}"`)))
        await AsyncStorage.setItem(INVENTORY, JSON.stringify(inventory));
    if (Object.keys(shopping).some(key => !rawShopping[1]?.includes(`"${key}"`)))
        await AsyncStorage.setItem(SHOPPING, JSON.stringify(shopping));
    return { inventory, shopping };
}

export function loadThreadStash() { return queue(read); }

export function changeThreadQuantity(brand, code, delta) {
    return queue(async () => {
        const state = await read();
        const key = threadKey(brand, code);
        state.inventory[key] = Math.max(0, Number(state.inventory[key] || 0) + delta);
        await AsyncStorage.setItem(INVENTORY, JSON.stringify(state.inventory));
        return state;
    });
}

export function toggleThreadShopping(brand, code) {
    return queue(async () => {
        const state = await read();
        const key = threadKey(brand, code);
        if (!state.shopping[key]) state.shopping[key] = true;
        else delete state.shopping[key];
        await AsyncStorage.setItem(SHOPPING, JSON.stringify(state.shopping));
        return state;
    });
}
