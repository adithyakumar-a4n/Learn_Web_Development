import express from "express";
import { handleError, notFound } from "./errors.js";
import { createOrderRoutes } from "./orders/order-routes.js";
import { mustBeOwner } from "./owner.js";
import { createWebhookRoute } from "./payments/webhook-route.js";
import { createProductRoutes } from "./products/product-routes.js";

export function createApp({ pool, uploads, adminToken, webhookSecret }) {
    const app = express();
    app.disable("x-powered-by");

    // Before express.json(): the signature belongs to the exact bytes of the body.
    app.use("/payments/webhook", createWebhookRoute({ pool, webhookSecret }));

    app.use(express.json({ limit: "20kb" }));
    const owner = mustBeOwner(adminToken);
    app.use("/products", createProductRoutes({ pool, uploads, owner }));
    app.use("/orders", createOrderRoutes({ pool, owner }));

    // nosniff: the browser never guesses that an uploaded file is a page.
    app.use("/photos", express.static(uploads, {
        immutable: true,
        maxAge: "1y",
        setHeaders: (response) => response.set("X-Content-Type-Options", "nosniff")
    }));

    app.use(notFound);
    app.use(handleError);
    return app;
}
