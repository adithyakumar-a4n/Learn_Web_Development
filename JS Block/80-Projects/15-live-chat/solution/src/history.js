import { DatabaseSync } from "node:sqlite";

export function openHistory(file) {
    const db = new DatabaseSync(file);
    db.exec(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS messages (
            id   INTEGER PRIMARY KEY,
            name TEXT NOT NULL,
            text TEXT NOT NULL,
            sent TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
        ) STRICT;
    `);
    const add = db.prepare("INSERT INTO messages (name, text) VALUES (?, ?) RETURNING *");
    const latest = db.prepare("SELECT * FROM messages ORDER BY id DESC LIMIT ?");

    return {
        add: (name, text) => add.get(name, text),
        latest: (count = 50) => latest.all(count).reverse()
    };
}
