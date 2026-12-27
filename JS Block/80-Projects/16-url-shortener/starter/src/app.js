import express from "express";

// POST /links          { "url": "https://…", "code": "optional" }
// GET  /links/:code    the statistics
// GET  /:code          forwards the visitor
export function createApp({ store, createLimit = 20 }) {
    const app = express();
    app.use(express.json({ limit: "10kb" }));
    return app;
}
