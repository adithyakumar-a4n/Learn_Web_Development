const cart = [
    { name: "Tea", price: 20, quantity: 2 },
    { name: "Dosa", price: 80, quantity: 1 },
];

const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
console.log(total);
