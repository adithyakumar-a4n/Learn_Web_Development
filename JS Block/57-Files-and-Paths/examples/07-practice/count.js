import { readFile } from "node:fs/promises";

const [name] = process.argv.slice(2);

try {
    const text = await readFile(name, "utf8");
    const lines = text.trimEnd().split(/\r?\n/).length;
    const words = text.split(/\s+/).filter(Boolean).length;
    console.log(`${lines} lines, ${words} words`);
} catch (error) {
    console.error(error.code === "ENOENT" ? `${name} does not exist` : error.message);
    process.exitCode = 1;
}
