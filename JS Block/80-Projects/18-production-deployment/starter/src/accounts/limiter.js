// Allows a number of attempts per key in each time window.
export function createLimiter({ limit, windowMs, now = Date.now }) {
    const counters = new Map();

    return function allow(key) {
        const time = now();
        const counter = counters.get(key);

        if (!counter || time >= counter.resetAt) {
            for (const [name, { resetAt }] of counters) {
                if (time >= resetAt) counters.delete(name);
            }
            counters.set(key, { count: 1, resetAt: time + windowMs });
            return true;
        }

        counter.count++;
        return counter.count <= limit;
    };
}
