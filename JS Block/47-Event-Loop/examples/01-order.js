console.log("1");

setTimeout(() => console.log("4: timer"), 0);

Promise.resolve().then(() => console.log("3: promise"));

console.log("2");
