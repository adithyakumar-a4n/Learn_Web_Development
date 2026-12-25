import path from "node:path";

const folder = path.resolve("public");

function safePath(name) {
    const file = path.resolve(folder, name);
    if (!file.startsWith(folder + path.sep)) throw new Error("Not allowed");
    return path.relative(folder, file);
}

console.log(safePath("menu.html"));

try {
    safePath("../.env");
} catch (error) {
    console.log(error.message);
}
