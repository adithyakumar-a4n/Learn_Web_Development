const a = require("./a.cjs");
console.log("b: a.ready =", a.ready);
exports.ready = true;
