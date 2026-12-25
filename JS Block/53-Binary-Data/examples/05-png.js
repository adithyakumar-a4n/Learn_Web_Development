const start = new Uint8Array([
    137, 80, 78, 71, 13, 10, 26, 10,
    0, 0, 0, 13, 73, 72, 68, 82,
    0, 0, 1, 64, 0, 0, 0, 200
]);

const isPng = [137, 80, 78, 71].every((byte, i) => start[i] === byte);
const view = new DataView(start.buffer);

console.log(isPng);
console.log(view.getUint32(16), "×", view.getUint32(20));
