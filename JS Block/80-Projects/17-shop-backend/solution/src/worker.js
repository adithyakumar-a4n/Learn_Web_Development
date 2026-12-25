import { setTimeout as sleep } from "node:timers/promises";
import { readConfig } from "./config.js";
import { createTables, openDatabase } from "./database.js";
import { createHandlers } from "./jobs/handlers.js";
import { runNextJob } from "./jobs/queue.js";

const pool = openDatabase(readConfig().DATABASE_URL);
await createTables(pool);

// Replace this function with the one of your email service.
const handlers = createHandlers({
    sendEmail: async ({ to, subject, text }) => console.log(`Email to ${to}: ${subject}. ${text}`)
});

let stopping = false;
for (const signal of ["SIGINT", "SIGTERM"]) process.once(signal, () => { stopping = true; });

console.log("Waiting for jobs");
while (!stopping) {
    try {
        const worked = await runNextJob(pool, handlers);
        if (!worked) await sleep(1000);
    } catch (error) {
        console.error("The database does not answer:", error.message);
        await sleep(5000);
    }
}
await pool.end();
