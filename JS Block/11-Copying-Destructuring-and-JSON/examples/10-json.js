const cart = [{ name: "Tea", quantity: 2 }];

const text = JSON.stringify(cart);
console.log(text);
console.log(typeof text);

const data = JSON.parse(text);
console.log(data[0].quantity);
