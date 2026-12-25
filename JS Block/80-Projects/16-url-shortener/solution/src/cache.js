// Keeps the most recently used entries. A Map remembers the order of its keys.
export function createCache(size) {
    const entries = new Map();

    return {
        get(key) {
            if (!entries.has(key)) return undefined;
            const value = entries.get(key);
            entries.delete(key);
            entries.set(key, value); // now it is the newest again
            return value;
        },
        set(key, value) {
            entries.delete(key);
            entries.set(key, value);
            if (entries.size > size) entries.delete(entries.keys().next().value);
        }
    };
}
