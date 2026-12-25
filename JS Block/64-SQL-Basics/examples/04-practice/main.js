import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync(":memory:");

db.exec(`
    CREATE TABLE films (
        id     INTEGER PRIMARY KEY,
        title  TEXT    NOT NULL,
        year   INTEGER NOT NULL,
        rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5)
    ) STRICT
`);

const add = db.prepare("INSERT INTO films (title, year, rating) VALUES (?, ?, ?)");
add.run("Blue Hour", 2019, 4);
add.run("Night Train", 2022, 3);
add.run("Monsoon", 2025, 5);

const recent = db.prepare("SELECT title FROM films WHERE year >= ? ORDER BY rating DESC").all(2020);
console.log(recent.map((film) => film.title));
console.log(db.prepare("SELECT AVG(rating) AS average FROM films").get().average);
