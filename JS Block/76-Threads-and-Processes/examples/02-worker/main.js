import { Worker } from "node:worker_threads";

function calculate(n) {
    return new Promise((resolve, reject) => {
        const worker = new Worker(new URL("./fibonacci.js", import.meta.url), { workerData: n });
        worker.once("message", resolve);
        worker.once("error", reject);
        worker.once("exit", (code) => {
            if (code !== 0) reject(new Error(`The worker stopped with code ${code}`));
        });
    });
}

let ticks = 0;
const clock = setInterval(() => ticks++, 5);

console.log(await calculate(32));
console.log("the main thread kept working:", ticks > 0);
clearInterval(clock);
