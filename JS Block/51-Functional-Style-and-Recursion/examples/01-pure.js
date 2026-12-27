let total = 0;

function addToTotal(price) {
    total += price;
    return total;
}

const sum = (prices) => prices.reduce((result, price) => result + price, 0);

console.log(addToTotal(20), addToTotal(20));
console.log(sum([20, 20]), sum([20, 20]));
