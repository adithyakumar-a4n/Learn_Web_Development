const bytes = new TextEncoder().encode("Hi ₹");

console.log([...bytes]);
console.log(new TextDecoder().decode(bytes));
console.log("Hi ₹".length, bytes.length);
