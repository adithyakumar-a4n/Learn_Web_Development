const menu = [
    { name: "Tea", price: 20 },
    { name: "Dosa", price: 80 },
    { name: "Samosa", price: 15 },
];

const cheap = menu.filter((dish) => dish.price < 50);
console.log(cheap.length);
console.log(cheap.map((dish) => dish.name));
