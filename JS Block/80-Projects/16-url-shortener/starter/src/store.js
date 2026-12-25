import { DatabaseSync } from "node:sqlite";

export function openStore(file) {
    const db = new DatabaseSync(file);
    // Step 1: create the tables "links" (code, url, created) and "visits" (code, day, count).

    return {
        reads: 0,                // how often find() asked the database
        add(code, url) {},       // false if the code is taken
        find(code) {},           // the address or undefined
        countVisit(code) {},     // only counts in memory
        saveVisits() {},         // writes the counted visits to the database
        stats(code) {}           // { code, url, created, visits, days: [{ day, visits }] }
    };
}
