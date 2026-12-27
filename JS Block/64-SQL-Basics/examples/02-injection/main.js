import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE users (name TEXT, secret TEXT)");
db.exec("INSERT INTO users VALUES ('Adithya', 'likes filter coffee'), ('admin', 'open sesame')");

const input = "nobody' OR '1' = '1";

const dangerous = db.prepare(`SELECT * FROM users WHERE name = '${input}'`).all();
const safe = db.prepare("SELECT * FROM users WHERE name = ?").all(input);

console.log("dangerous:", dangerous.length, "rows");
console.log("safe:", safe.length, "rows");
