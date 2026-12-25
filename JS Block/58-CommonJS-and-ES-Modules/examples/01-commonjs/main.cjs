const path = require("node:path");
const { add } = require("./math.cjs");

console.log(add(2, 3));
console.log(path.basename(__filename));
