const prices = new Map([
    ["Tea", 20],
    ["Dosa", 80],
]);

for (const [name, price] of prices) {
    console.log(`${name}: ₹${price}`);
}
