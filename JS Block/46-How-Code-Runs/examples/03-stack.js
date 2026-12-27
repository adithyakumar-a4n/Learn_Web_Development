function total(price) {
    console.log("2. total starts");
    const result = price + tax(price);
    console.log("4. total ends");
    return result;
}

function tax(price) {
    console.log("3. tax runs");
    return price * 0.18;
}

console.log("1. start");
console.log("5. result", total(100));
