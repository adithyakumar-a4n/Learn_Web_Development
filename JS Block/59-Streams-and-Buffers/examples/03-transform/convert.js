import { createReadStream } from "node:fs";
import { createInterface } from "node:readline";
import { pipeline } from "node:stream/promises";

async function* toLines(source) {
    yield* createInterface({ input: source, crlfDelay: Infinity });
}

async function* toJSON(lines) {
    let names;
    for await (const line of lines) {
        const values = line.split(",");
        if (!names) {
            names = values;
            continue;
        }
        const entry = Object.fromEntries(names.map((name, i) => [name, values[i]]));
        yield `${JSON.stringify(entry)}\n`;
    }
}

await pipeline(createReadStream("dishes.csv"), toLines, toJSON, process.stdout, { end: false });
