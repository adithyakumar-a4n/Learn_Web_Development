import { mkdir } from "node:fs/promises";
import { createApp } from "./app.js";
import { readConfig } from "./config.js";
import { createTables, openDatabase } from "./database.js";

const config = readConfig();
const pool = openDatabase(config.DATABASE_URL);
await createTables(pool);
await mkdir(config.UPLOADS, { recursive: true });

const app = createApp({
    pool,
    uploads: config.UPLOADS,
    adminToken: config.ADMIN_TOKEN,
    webhookSecret: config.WEBHOOK_SECRET
});

const server = app.listen(config.PORT, (error) => {
    if (error) throw error;
    console.log(`The shop is open: http://localhost:${config.PORT}/products`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
    process.once(signal, () => server.close(() => pool.end()));
}
