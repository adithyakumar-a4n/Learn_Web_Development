import express from "express";

export function createApp({ db }) {
    const app = express();

    // Step 3: read JSON, and connect the routes from tasks/task-routes.js.

    // Step 5: answer unknown addresses, and handle all errors in one place.
    // Every error looks like this: { "error": { "message": "…", "fields": {} } }

    return app;
}
