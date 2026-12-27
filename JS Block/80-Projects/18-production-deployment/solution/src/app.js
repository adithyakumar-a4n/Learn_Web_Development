import express from "express";
import helmet from "helmet";
import { createAccountRepository } from "./accounts/account-repository.js";
import { createAccountRoutes, findVisitor, mustBeLoggedIn } from "./accounts/account-routes.js";
import { handleError, notFound } from "./errors.js";
import { createHealthRoutes } from "./health.js";
import { logRequests } from "./logger.js";
import { createTaskRepository } from "./tasks/task-repository.js";
import { createTaskRoutes } from "./tasks/task-routes.js";

export function createApp({ db, loginLimit, state = { stopping: false }, trustedProxies = 0 }) {
    const app = express();
    app.disable("x-powered-by");

    // Behind a proxy, request.ip is the visitor only if Express knows how many proxies to trust.
    app.set("trust proxy", trustedProxies);

    app.use(logRequests);
    app.use(helmet());
    app.use("/health", createHealthRoutes({ db, state }));
    app.use(express.json({ limit: "10kb" }));

    const accounts = createAccountRepository(db);
    app.use(findVisitor(accounts));
    app.use(createAccountRoutes(accounts, { loginLimit }));
    app.use("/tasks", mustBeLoggedIn, createTaskRoutes(createTaskRepository(db)));

    app.use(notFound);
    app.use(handleError);
    return app;
}
