export function createBreaker(action, { failures = 3, pauseMs = 10_000, now = Date.now } = {}) {
    let count = 0;
    let openUntil = 0;

    return async (...values) => {
        if (now() < openUntil) throw new Error("Paused: the service is not available");
        try {
            const result = await action(...values);
            count = 0;
            return result;
        } catch (error) {
            count++;
            if (count >= failures) openUntil = now() + pauseMs;
            throw error;
        }
    };
}
