"use strict";

const order = { dish: "Dosa" };

Object.defineProperty(order, "id", { value: 7, enumerable: true });
Object.defineProperty(order, "note", { value: "for table 4" });

console.log(Object.keys(order));
console.log(order.note);

try {
    order.id = 8;
} catch (error) {
    console.log(error.message);
}
