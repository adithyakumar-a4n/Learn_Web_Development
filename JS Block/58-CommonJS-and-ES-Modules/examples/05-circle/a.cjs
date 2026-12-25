exports.ready = false;
const b = require("./b.cjs");
exports.ready = true;
console.log("a: b.ready =", b.ready);
