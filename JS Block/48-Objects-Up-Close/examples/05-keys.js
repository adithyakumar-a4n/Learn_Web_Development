const seats = {};
seats[1] = "Adithya";

console.log(seats["1"]);
console.log(Object.keys({ b: 0, 2: 0, a: 0, 1: 0 }));

const table = { [{}]: "?" };
console.log(Object.keys(table));
