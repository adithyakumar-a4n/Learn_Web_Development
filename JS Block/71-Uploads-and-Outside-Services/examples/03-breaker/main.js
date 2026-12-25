import { createBreaker } from "./breaker.js";

let time = 0;
let working = false;
let calls = 0;

const load = createBreaker(async () => {
    calls++;
    if (!working) throw new Error("No answer");
    return "Loaded";
}, { failures: 2, now: () => time });

for (let i = 0; i < 4; i++) await load().catch((error) => console.log(error.message));
console.log("real calls:", calls);

time = 10_000;
working = true;
console.log(await load());
