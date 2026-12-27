const words = ["tea", "milk", "tea", "sugar", "tea"];
const counts = new Map();

for (const word of words) {
    counts.set(word, (counts.get(word) ?? 0) + 1);
}

console.log(counts.get("tea"));
console.log(counts);
