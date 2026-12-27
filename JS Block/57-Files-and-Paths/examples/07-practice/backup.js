import { copyFile, mkdir, readdir } from "node:fs/promises";
import path from "node:path";

const files = (await readdir(".")).filter((name) => path.extname(name) === ".txt");

await mkdir("backup", { recursive: true });
await Promise.all(files.map((name) => copyFile(name, path.join("backup", name))));
console.log(`Copied ${files.length} files`);
