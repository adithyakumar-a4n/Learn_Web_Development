const buffer = new ArrayBuffer(4);
const bytes = new Uint8Array(buffer);

bytes[0] = 72;
bytes[1] = 105;

console.log(buffer.byteLength);
console.log([...bytes]);
