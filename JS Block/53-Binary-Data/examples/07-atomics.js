const shared = new Int32Array(new ArrayBuffer(4));

Atomics.add(shared, 0, 5);
Atomics.add(shared, 0, 2);
console.log(Atomics.load(shared, 0));
