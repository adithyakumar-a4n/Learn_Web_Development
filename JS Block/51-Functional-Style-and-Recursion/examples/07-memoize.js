function memoize(action) {
    const results = new Map();
    return (value) => {
        if (!results.has(value)) results.set(value, action(value));
        return results.get(value);
    };
}

let calls = 0;
const slowSquare = memoize((n) => {
    calls++;
    return n * n;
});

console.log(slowSquare(9), slowSquare(9), calls);
