import { createCache } from "./cache.js";

let time = 0;
let queries = 0;
const cache = createCache({ ttlMs: 60_000, now: () => time });

async function loadBestSellers() {
    queries++;
    return ["Dosa", "Biryani"];
}

const bestSellers = () => cache.get("best-sellers", loadBestSellers);

await Promise.all([bestSellers(), bestSellers(), bestSellers()]);
console.log("three visitors:", queries, "query");

time = 60_000;
await bestSellers();
console.log("one minute later:", queries, "queries");

cache.delete("best-sellers");
await bestSellers();
console.log("after a change:", queries, "queries");
