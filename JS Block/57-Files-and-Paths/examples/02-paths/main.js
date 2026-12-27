import path from "node:path";

const file = path.join("data", "2026", "menu.json");

console.log(path.basename(file));
console.log(path.extname(file));
console.log(path.basename(file, ".json"));
console.log(path.isAbsolute(file));
