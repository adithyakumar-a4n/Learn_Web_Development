import { createOrder, countOrders } from "./orders.js";

const key = "8f14e45f";

console.log(createOrder(key, { dish: "Dosa" }));
console.log(createOrder(key, { dish: "Dosa" }));
console.log("orders:", countOrders());
