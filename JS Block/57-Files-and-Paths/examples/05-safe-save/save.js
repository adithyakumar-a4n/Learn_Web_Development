import { writeFile, rename } from "node:fs/promises";

export async function saveJSON(file, data) {
    const temporary = `${file}.tmp`;
    await writeFile(temporary, JSON.stringify(data, null, 4));
    await rename(temporary, file);
}
