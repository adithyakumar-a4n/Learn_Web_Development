import { Router } from "express";

export function createHealthRoutes({ db, state }) {
    const router = Router();

    // Is the program alive? If not, start it again.
    router.get("/live", (request, response) => response.json({ status: "ok" }));

    // Can it work right now? If not, send the visitors to another copy.
    router.get("/ready", (request, response) => {
        if (state.stopping) return response.status(503).json({ status: "stopping" });
        db.prepare("SELECT 1").get();
        response.json({ status: "ok" });
    });

    return router;
}
