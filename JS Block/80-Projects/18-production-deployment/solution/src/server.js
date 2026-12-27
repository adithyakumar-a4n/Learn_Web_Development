import { mkdirSync } from "node:fs";
import path from "node:path";
import { createApp } from "./app.js";
import { readConfig } from "./config.js";
import { openDatabase } from "./database.js";
import { log } from "./logger.js";
import { createShutdown } from "./shutdown.js";

const config = readConfig();
mkdirSync(path.dirname(config.DATABASE_FILE), { recursive: true });

const db = openDatabase(config.DATABASE_FILE);
const state = { stopping: false };
const app = createApp({ db, state, trustedProxies: config.TRUSTED_PROXIES });

const server = app.listen(config.PORT, (error) => {
    if (error) throw error;
    log.info("started", { port: server.address().port });
});

const shutdown = createShutdown({ server, db, state });
process.on("SIGTERM", () => shutdown("SIGTERM")); // Docker and most hosts
process.on("SIGINT", () => shutdown("SIGINT")); // Ctrl + C
