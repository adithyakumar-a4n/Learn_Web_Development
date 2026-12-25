import { readFile } from "node:fs/promises";
import pg from "pg";

export function openDatabase(connectionString, { schema = "public" } = {}) {
    if (!connectionString) throw new Error("Please set DATABASE_URL");
    const pool = new pg.Pool({ connectionString, options: `-c search_path=${schema}` });
    pool.on("error", (error) => console.error("Database connection lost:", error.message));
    return pool;
}

export async function createTables(pool) {
    await pool.query(await readFile(new URL("./schema.sql", import.meta.url), "utf8"));
}

// Everything inside happens completely, or not at all.
export async function inTransaction(pool, work) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const result = await work(client);
        await client.query("COMMIT");
        return result;
    } catch (error) {
        await client.query("ROLLBACK").catch(() => {});
        throw error;
    } finally {
        client.release();
    }
}
