import { can, canRead } from "./permissions.js";

const guest = { id: 1, role: "guest" };
const cook = { id: 2, role: "cook" };
const order = { id: 50, userId: 1 };

console.log("guest deletes:", can(guest, "order:delete"));
console.log("guest reads own order:", canRead(guest, order));
console.log("other guest reads it:", canRead({ id: 3, role: "guest" }, order));
console.log("cook reads it:", canRead(cook, order));
console.log("not logged in:", canRead(undefined, order));
