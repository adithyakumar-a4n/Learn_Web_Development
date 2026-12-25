import { createReadStream, createWriteStream } from "node:fs";
import { stat, writeFile } from "node:fs/promises";
import { pipeline } from "node:stream/promises";
import { createGzip } from "node:zlib";

await writeFile("large.txt", "Hello from Hyderabad\n".repeat(50_000));

await pipeline(
    createReadStream("large.txt"),
    createGzip(),
    createWriteStream("large.txt.gz")
);

const before = (await stat("large.txt")).size;
const after = (await stat("large.txt.gz")).size;
console.log(before, after < before / 100);
