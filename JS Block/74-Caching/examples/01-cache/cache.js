export function createCache({ ttlMs, maxEntries = 1000, now = Date.now }) {
    const entries = new Map();

    return {
        async get(key, load) {
            const found = entries.get(key);
            if (found && found.expires > now()) return found.value;

            const value = Promise.resolve(load());
            entries.delete(key);
            entries.set(key, { value, expires: now() + ttlMs });
            if (entries.size > maxEntries) entries.delete(entries.keys().next().value);

            value.catch(() => {
                if (entries.get(key)?.value === value) entries.delete(key);
            });
            return value;
        },
        delete: (key) => entries.delete(key)
    };
}
