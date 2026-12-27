import { DatabaseSync } from "node:sqlite";

export function openDatabase(file) {
    const db = new DatabaseSync(file);
    db.exec(`
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS users (
            id            INTEGER PRIMARY KEY,
            email         TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL
        ) STRICT;

        CREATE TABLE IF NOT EXISTS sessions (
            token_hash TEXT    PRIMARY KEY,
            user_id    INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
            expires    INTEGER NOT NULL
        ) STRICT;

        CREATE TABLE IF NOT EXISTS tasks (
            id      INTEGER PRIMARY KEY,
            user_id INTEGER NOT NULL REFERENCES users ON DELETE CASCADE,
            text    TEXT    NOT NULL CHECK (length(text) BETWEEN 1 AND 200),
            done    INTEGER NOT NULL DEFAULT 0 CHECK (done IN (0, 1)),
            created TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
        ) STRICT;
        CREATE INDEX IF NOT EXISTS tasks_by_user ON tasks (user_id);
    `);
    return db;
}
