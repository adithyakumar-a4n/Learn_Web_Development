import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync(":memory:");

db.exec(`
    CREATE TABLE dishes (
        id    INTEGER PRIMARY KEY,
        name  TEXT    NOT NULL UNIQUE,
        price INTEGER NOT NULL CHECK (price > 0),
        type  TEXT    NOT NULL DEFAULT 'breakfast'
    ) STRICT
`);

const insert = db.prepare("INSERT INTO dishes (name, price) VALUES (?, ?)");
insert.run("Idli", 40);
const { lastInsertRowid } = insert.run("Dosa", 60);

console.log(lastInsertRowid);
console.log(db.prepare("SELECT name, price FROM dishes").all().map((row) => ({ ...row })));
