import { DatabaseSync } from "node:sqlite";

export function openDatabase(file) {
    const db = new DatabaseSync(file);
    db.exec(`
        PRAGMA journal_mode = WAL;
        CREATE TABLE IF NOT EXISTS tasks (
            id      INTEGER PRIMARY KEY,
            text    TEXT    NOT NULL CHECK (length(text) BETWEEN 1 AND 200),
            done    INTEGER NOT NULL DEFAULT 0 CHECK (done IN (0, 1)),
            created TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
        ) STRICT;
    `);
    return db;
}
