// npm run backup -- backups/tasks-2026-06-01.db
// Copies the database safely while the server is running. Copying the file itself is not safe.
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { backup, DatabaseSync } from "node:sqlite";
import { readConfig } from "../src/config.js";

const target = process.argv[2];

if (!target || existsSync(target)) {
    console.error("Please name a new file: npm run backup -- backups/tasks.db");
    process.exitCode = 1;
} else {
    const db = new DatabaseSync(readConfig().DATABASE_FILE, { readOnly: true });
    await mkdir(path.dirname(target), { recursive: true });
    await backup(db, target);
    db.close();

    // A backup counts only after it was read again.
    const copy = new DatabaseSync(target, { readOnly: true });
    const { integrity_check: result } = copy.prepare("PRAGMA integrity_check").get();
    const { count } = copy.prepare("SELECT count(*) AS count FROM tasks").get();
    copy.close();
    console.log(`${target}: ${result}, ${count} tasks`);
    if (result !== "ok") process.exitCode = 1;
}
