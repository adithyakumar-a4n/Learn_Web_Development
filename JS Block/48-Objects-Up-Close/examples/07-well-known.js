const price = {
    amount: 60,
    [Symbol.toPrimitive](hint) {
        return hint === "string" ? `₹${this.amount}` : this.amount;
    }
};

console.log(`${price}`);
console.log(price * 2);
