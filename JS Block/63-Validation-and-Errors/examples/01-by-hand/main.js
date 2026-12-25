import { checkDish } from "./check.js";

console.log(checkDish({ name: " Dosa ", price: 60, isAdmin: true }));
console.log(checkDish({ price: "60" }));
console.log(checkDish(null));
