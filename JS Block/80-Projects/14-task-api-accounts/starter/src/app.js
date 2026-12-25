import express from "express";
import { handleError, notFound } from "./errors.js";
import { createTaskRepository } from "./tasks/task-repository.js";
import { createTaskRoutes } from "./tasks/task-routes.js";

export function createApp({ db }) {
    const app = express();
    app.disable("x-powered-by");
    app.use(express.json({ limit: "10kb" }));

    app.use("/tasks", createTaskRoutes(createTaskRepository(db)));

    app.use(notFound);
    app.use(handleError);
    return app;
}
