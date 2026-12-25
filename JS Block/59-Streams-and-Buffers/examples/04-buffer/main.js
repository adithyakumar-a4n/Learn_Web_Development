const buffer = Buffer.from("Dosa ₹");

console.log(buffer.length);
console.log(buffer.toString("hex"));
console.log(buffer.toString("base64"));
console.log(buffer.subarray(0, 4).toString());
