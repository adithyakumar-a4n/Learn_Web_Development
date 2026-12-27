import { listDishes } from "./list.js";

const dishes = [
    { name: "Dosa", price: 60, type: "breakfast" },
    { name: "Idli", price: 40, type: "breakfast" },
    { name: "Biryani", price: 220, type: "lunch" },
    { name: "Vada", price: 45, type: "breakfast" }
];

console.log(listDishes(dishes, { type: "breakfast", sort: "price", limit: "2" }));
console.log(listDishes(dishes, { limit: "9999", page: "-3" }).page);
