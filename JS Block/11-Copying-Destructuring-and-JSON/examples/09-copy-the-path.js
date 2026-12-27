const order = { id: 1, address: { city: "Hyderabad", street: "Main Road" } };
const moved = { ...order, address: { ...order.address, city: "Chennai" } };

console.log(order.address.city);
console.log(moved.address);
