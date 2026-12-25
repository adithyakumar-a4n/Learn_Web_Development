import { inTransaction } from "../database.js";

export async function addJob(client, kind, data, { delaySeconds = 0 } = {}) {
    await client.query(
        "INSERT INTO jobs (kind, data, run_at) VALUES ($1, $2, now() + $3 * interval '1 second')",
        [kind, data, delaySeconds]
    );
}

// Runs one job. Returns false if nothing is waiting.
export function runNextJob(pool, handlers, { maxAttempts = 5, report = console.error } = {}) {
    return inTransaction(pool, async (client) => {
        // SKIP LOCKED: several workers never take the same job.
        const { rows: [job] } = await client.query(`
            SELECT id, kind, data, attempts FROM jobs
            WHERE NOT failed AND run_at <= now()
            ORDER BY run_at LIMIT 1
            FOR UPDATE SKIP LOCKED
        `);
        if (!job) return false;

        await client.query("SAVEPOINT before_job");
        try {
            const handler = handlers[job.kind];
            if (!handler) throw new Error(`There is no handler for "${job.kind}"`);
            await handler(job.data, client);
            await client.query("DELETE FROM jobs WHERE id = $1", [job.id]);
        } catch (error) {
            await client.query("ROLLBACK TO SAVEPOINT before_job"); // take back what the job changed
            const attempts = job.attempts + 1;
            report(`Job ${job.id} (${job.kind}), attempt ${attempts}: ${error.message}`);
            await client.query(
                `UPDATE jobs SET attempts = $2, failed = $3, run_at = now() + $4 * interval '1 second'
                 WHERE id = $1`,
                [job.id, attempts, attempts >= maxAttempts, 2 ** attempts]
            );
        }
        return true;
    });
}
