import { readFile, writeFile, appendFile } from "node:fs/promises";

await writeFile("menu.txt", "Idli\nDosa\n");
await appendFile("menu.txt", "Vada\n");

const text = await readFile("menu.txt", "utf8");
const dishes = text.trim().split("\n");

console.log(dishes);
