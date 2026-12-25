import { DatabaseSync } from "node:sqlite";

// Step 1: save messages, and return the latest ones with the oldest first.
export function openHistory(file) {
    const db = new DatabaseSync(file);
    return {
        add(name, text) {},      // { id, name, text, sent }
        latest(count = 50) {}
    };
}
