import { mkdir, readdir, writeFile, rm, stat } from "node:fs/promises";
import path from "node:path";

await mkdir("photos/2026", { recursive: true });
await writeFile("photos/fort.txt", "Golconda");
await writeFile("photos/2026/lake.txt", "Hussain Sagar");

for (const entry of await readdir("photos", { withFileTypes: true, recursive: true })) {
    if (!entry.isFile()) continue;
    const { size } = await stat(path.join(entry.parentPath, entry.name));
    console.log(entry.name, size, "bytes");
}

await rm("photos", { recursive: true });
