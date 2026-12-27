import { createReadStream, createWriteStream } from "node:fs";
import { readFile } from "node:fs/promises";
import { createInterface } from "node:readline";
import { pipeline } from "node:stream/promises";

let count = 0;
for await (const line of createInterface({ input: createReadStream("poem.txt") })) count++;
console.log(count);

await pipeline(
    createReadStream("poem.txt", "utf8"),
    async function* (source) {
        for await (const text of source) yield text.toUpperCase();
    },
    createWriteStream("loud.txt")
);
console.log(await readFile("loud.txt", "utf8"));
