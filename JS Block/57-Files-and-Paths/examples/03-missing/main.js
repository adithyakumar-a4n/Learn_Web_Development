import { readFile } from "node:fs/promises";

async function loadMenu() {
    try {
        return JSON.parse(await readFile("menu.json", "utf8"));
    } catch (error) {
        if (error.code === "ENOENT") return [];
        throw error;
    }
}

console.log(await loadMenu());
