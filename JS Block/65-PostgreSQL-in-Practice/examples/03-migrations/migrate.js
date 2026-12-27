import { readdir, readFile } from "node:fs/promises";
import pg from "pg";

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
await client.query("CREATE TABLE IF NOT EXISTS migrations (name text PRIMARY KEY)");

const done = new Set((await client.query("SELECT name FROM migrations")).rows.map((row) => row.name));

for (const name of (await readdir("migrations")).sort()) {
    if (done.has(name)) continue;
    const sql = await readFile(`migrations/${name}`, "utf8");
    try {
        await client.query("BEGIN");
        await client.query(sql);
        await client.query("INSERT INTO migrations VALUES ($1)", [name]);
        await client.query("COMMIT");
        console.log(`${name} done`);
    } catch (error) {
        await client.query("ROLLBACK");
        console.error(`${name} failed: ${error.message}`);
        process.exitCode = 1;
        break;
    }
}

console.log("The database is up to date");
await client.end();
