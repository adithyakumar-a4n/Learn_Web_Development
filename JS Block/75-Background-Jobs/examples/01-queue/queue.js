import pg from "pg";

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

export async function createTable() {
    await pool.query(`
        DROP TABLE IF EXISTS jobs;
        CREATE TABLE jobs (
            id       bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
            kind     text NOT NULL,
            data     jsonb NOT NULL,
            attempts integer NOT NULL DEFAULT 0,
            run_at   timestamptz NOT NULL DEFAULT now(),
            failed   boolean NOT NULL DEFAULT false
        )
    `);
}

export const addJob = (kind, data, client = pool) =>
    client.query("INSERT INTO jobs (kind, data) VALUES ($1, $2)", [kind, data]);

export async function runNextJob(handlers, { maxAttempts = 3, pauseMs = 1000 } = {}) {
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const { rows: [job] } = await client.query(`
            SELECT * FROM jobs
            WHERE NOT failed AND run_at <= now()
            ORDER BY id
            LIMIT 1
            FOR UPDATE SKIP LOCKED
        `);
        if (!job) {
            await client.query("COMMIT");
            return false;
        }

        try {
            await handlers[job.kind](job.data);
            await client.query("DELETE FROM jobs WHERE id = $1", [job.id]);
        } catch (error) {
            const attempts = job.attempts + 1;
            console.log(`Job ${job.id}, attempt ${attempts}: ${error.message}`);
            await client.query(
                `UPDATE jobs SET attempts = $2, failed = $3,
                 run_at = now() + $4 * interval '1 millisecond' WHERE id = $1`,
                [job.id, attempts, attempts >= maxAttempts, pauseMs * 2 ** attempts]
            );
        }
        await client.query("COMMIT");
        return true;
    } catch (error) {
        await client.query("ROLLBACK").catch(() => {});
        throw error;
    } finally {
        client.release();
    }
}
