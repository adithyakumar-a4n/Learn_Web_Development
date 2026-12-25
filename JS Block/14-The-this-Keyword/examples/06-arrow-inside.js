const cart = {
    discount: 10,
    prices: [100, 50],
    getTotals() {
        return this.prices.map((price) => price - this.discount);
    },
};

console.log(cart.getTotals());
