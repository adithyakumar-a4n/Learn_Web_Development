import { log } from "./logger.js";

// Returns a function that finishes open requests, closes the database and then ends the program.
export function createShutdown({ server, db, state, exit = process.exit, maxMs = 10_000 }) {
    return function shutdown(reason) {
        if (state.stopping) return;
        state.stopping = true;
        log.info("stopping", { reason });

        const timer = setTimeout(() => {
            log.error("open requests took too long");
            exit(1);
        }, maxMs);

        server.close(() => {
            clearTimeout(timer);
            db.close();
            log.info("stopped");
            exit(0);
        });
    };
}
