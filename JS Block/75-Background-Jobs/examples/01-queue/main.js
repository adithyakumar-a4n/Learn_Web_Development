import { addJob, createTable, pool, runNextJob } from "./queue.js";

await createTable();
await addJob("email", { to: "adithya@example.com" });
await addJob("invoice", { order: 7 });

const handlers = {
    email: async ({ to }) => console.log(`Email to ${to}`),
    invoice: async () => { throw new Error("The printer is on fire"); }
};

for (let round = 0; round < 20; round++) {
    const worked = await runNextJob(handlers, { pauseMs: 10 });
    if (!worked) await new Promise((resolve) => setTimeout(resolve, 20));
}

const { rows } = await pool.query("SELECT kind, attempts, failed FROM jobs");
console.log(rows);
await pool.end();
