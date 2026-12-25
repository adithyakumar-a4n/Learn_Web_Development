function priceWithTax(price) {
    return price * 1.18;
}

const total = priceWithTax(100);
console.log(total);
console.log(priceWithTax(50) + 10);
