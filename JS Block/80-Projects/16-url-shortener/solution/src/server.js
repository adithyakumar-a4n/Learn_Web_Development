import { createApp } from "./app.js";
import { openStore } from "./store.js";

const port = Number(process.env.PORT ?? 4000);
const store = openStore(process.env.DATABASE_FILE ?? "links.db");
const timer = setInterval(() => store.saveVisits(), 5000);

const server = createApp({ store }).listen(port, (error) => {
    if (error) throw error;
    console.log(`Listening on http://localhost:${port}`);
});

for (const signal of ["SIGINT", "SIGTERM"]) {
    process.once(signal, () => {
        clearInterval(timer);
        server.close(() => {
            store.saveVisits(); // the last seconds count too
            process.exit(0);
        });
    });
}
