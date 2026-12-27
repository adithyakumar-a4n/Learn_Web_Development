const bytes = new Uint8Array([250]);
bytes[0] += 10;
console.log(bytes[0]);

const picture = new Uint8ClampedArray([250]);
picture[0] += 10;
console.log(picture[0]);
