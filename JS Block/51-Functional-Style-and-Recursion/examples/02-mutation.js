const cheapestWrong = (prices) => prices.sort((a, b) => a - b)[0];
const cheapest = (prices) => prices.toSorted((a, b) => a - b)[0];

const prices = [60, 20, 40];
console.log(cheapest(prices), prices);
console.log(cheapestWrong(prices), prices);
