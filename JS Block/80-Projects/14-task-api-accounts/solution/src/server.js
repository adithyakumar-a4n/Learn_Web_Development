import { createApp } from "./app.js";
import { openDatabase } from "./database.js";

const port = Number(process.env.PORT ?? 4000);
const db = openDatabase(process.env.DATABASE_FILE ?? "tasks.db");

createApp({ db }).listen(port, (error) => {
    if (error) throw error;
    console.log(`Open http://localhost:${port}/tasks`);
});
