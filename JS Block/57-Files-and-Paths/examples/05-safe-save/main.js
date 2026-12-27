import { readFile } from "node:fs/promises";
import { saveJSON } from "./save.js";

await saveJSON("menu.json", [{ name: "Dosa", price: 60 }]);
console.log(await readFile("menu.json", "utf8"));
