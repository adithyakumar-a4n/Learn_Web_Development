import { DatabaseSync } from "node:sqlite";

export function openDatabase(file) {
    const db = new DatabaseSync(file);
    // Step 1: create the table "tasks" if it does not exist: id, text, done, created
    return db;
}
