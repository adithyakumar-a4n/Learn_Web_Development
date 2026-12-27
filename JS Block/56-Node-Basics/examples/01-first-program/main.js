import os from "node:os";

const cores = os.availableParallelism();

console.log("Hello from Node.js");
console.log(cores > 0 ? "I can see the processor" : "Something is strange");
