async function mapLimit(items, limit, action) {
    const results = [];
    let next = 0;

    async function worker() {
        while (next < items.length) {
            const index = next++;
            results[index] = await action(items[index]);
        }
    }

    await Promise.all(Array.from({ length: limit }, worker));
    return results;
}

mapLimit([1, 2, 3, 4, 5], 2, async (number) => number * 2).then(console.log);
