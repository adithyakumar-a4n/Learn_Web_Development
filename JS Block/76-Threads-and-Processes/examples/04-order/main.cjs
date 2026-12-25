setTimeout(() => console.log("5 or 4: timer"), 0);
setImmediate(() => console.log("4 or 5: immediate"));
Promise.resolve().then(() => console.log("3: promise"));
process.nextTick(() => console.log("2: nextTick"));
console.log("1: script");
