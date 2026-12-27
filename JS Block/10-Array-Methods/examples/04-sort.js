const menu = [
    { name: "Dosa", price: 80 },
    { name: "Samosa", price: 15 },
    { name: "Tea", price: 20 },
];

const byPrice = menu.toSorted((a, b) => a.price - b.price);
console.log(byPrice.map((dish) => dish.name));
