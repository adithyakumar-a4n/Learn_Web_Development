const menu = [
    { name: "Tea", price: 20 },
    { name: "Samosa", price: 15 },
    { name: "Dosa", price: 80 },
];

console.log(menu[1].name);

for (const dish of menu) {
    console.log(`${dish.name}: ₹${dish.price}`);
}
