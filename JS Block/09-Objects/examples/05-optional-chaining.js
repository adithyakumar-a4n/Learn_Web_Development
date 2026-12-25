const order = { id: 43 };

console.log(order.customer?.city);
console.log(order.customer?.city ?? "No address yet");
