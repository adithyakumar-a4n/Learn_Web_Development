import express from "express";
import { createAccountRepository } from "./accounts/account-repository.js";
import { createAccountRoutes, findVisitor, mustBeLoggedIn } from "./accounts/account-routes.js";
import { handleError, notFound } from "./errors.js";
import { createTaskRepository } from "./tasks/task-repository.js";
import { createTaskRoutes } from "./tasks/task-routes.js";

export function createApp({ db, loginLimit }) {
    const app = express();
    app.disable("x-powered-by");
    app.use(express.json({ limit: "10kb" }));

    const accounts = createAccountRepository(db);
    app.use(findVisitor(accounts));
    app.use(createAccountRoutes(accounts, { loginLimit }));
    app.use("/tasks", mustBeLoggedIn, createTaskRoutes(createTaskRepository(db)));

    app.use(notFound);
    app.use(handleError);
    return app;
}
