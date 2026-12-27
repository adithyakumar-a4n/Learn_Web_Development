const durations = [40, 42, 38, 45, 41, 39, 43, 40, 44, 2900];

const average = durations.reduce((sum, time) => sum + time, 0) / durations.length;

function percentile(values, share) {
    const sorted = values.toSorted((a, b) => a - b);
    return sorted[Math.ceil(sorted.length * share) - 1];
}

console.log("average:", average);
console.log("p50:", percentile(durations, 0.5));
console.log("p95:", percentile(durations, 0.95));
