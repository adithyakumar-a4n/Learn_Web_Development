import { DatabaseSync } from "node:sqlite";
import { createCache } from "./cache.js";

export function openStore(file) {
    const db = new DatabaseSync(file);
    db.exec(`
        PRAGMA journal_mode = WAL;
        PRAGMA foreign_keys = ON;

        CREATE TABLE IF NOT EXISTS links (
            code    TEXT PRIMARY KEY,
            url     TEXT NOT NULL,
            created TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
        ) STRICT;

        -- One row per link and day, not one row per visit. No personal data is stored.
        CREATE TABLE IF NOT EXISTS visits (
            code  TEXT    NOT NULL REFERENCES links,
            day   TEXT    NOT NULL,
            count INTEGER NOT NULL,
            PRIMARY KEY (code, day)
        ) STRICT;
    `);

    const add = db.prepare("INSERT INTO links (code, url) VALUES (?, ?) ON CONFLICT DO NOTHING");
    const find = db.prepare("SELECT code, url, created FROM links WHERE code = ?");
    const days = db.prepare("SELECT day, count AS visits FROM visits WHERE code = ? ORDER BY day");
    const addVisits = db.prepare(`
        INSERT INTO visits (code, day, count) VALUES (?, ?, ?)
        ON CONFLICT (code, day) DO UPDATE SET count = count + excluded.count
    `);

    const cache = createCache(1000);
    let waiting = new Map(); // "day code" -> number of visits

    return {
        reads: 0,

        add: (code, url) => add.run(code, url).changes > 0,

        find(code) {
            const known = cache.get(code);
            if (known) return known;
            this.reads++;
            const url = find.get(code)?.url;
            if (url) cache.set(code, url);
            return url;
        },

        countVisit(code) {
            const key = `${new Date().toISOString().slice(0, 10)} ${code}`;
            waiting.set(key, (waiting.get(key) ?? 0) + 1);
        },

        // One transaction for hundreds of visits is much faster than one for each.
        saveVisits() {
            if (waiting.size === 0) return;
            db.exec("BEGIN");
            try {
                for (const [key, count] of waiting) {
                    const [day, code] = key.split(" ");
                    addVisits.run(code, day, count);
                }
                db.exec("COMMIT");
                waiting = new Map();
            } catch (error) {
                db.exec("ROLLBACK");
                throw error;
            }
        },

        stats(code) {
            const link = find.get(code);
            if (!link) return undefined;
            const list = days.all(code);
            return { ...link, visits: list.reduce((sum, { visits }) => sum + visits, 0), days: list };
        }
    };
}
