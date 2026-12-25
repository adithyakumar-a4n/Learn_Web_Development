import { createLimiter } from "./limiter.js";

let time = 0;
const allow = createLimiter({ limit: 3, windowMs: 60_000, now: () => time });

const attempts = [1, 2, 3, 4].map(() => allow("203.0.113.5"));
console.log(attempts);
console.log("someone else:", allow("203.0.113.9"));

time = 60_000;
console.log("one minute later:", allow("203.0.113.5"));
