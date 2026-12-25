import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";

const lines = createInterface({ input: createReadStream("server.log"), crlfDelay: Infinity });
let number = 0;

for await (const line of lines) {
    number++;
    if (line.includes("ERROR")) console.log(`${number}: ${line}`);
}
