const prices = [100, 250, 40];
const withTax = prices.map((price) => price * 1.18);
const labels = withTax.map((price) => `₹${price.toFixed(2)}`);

console.log(labels);
console.log(prices);
