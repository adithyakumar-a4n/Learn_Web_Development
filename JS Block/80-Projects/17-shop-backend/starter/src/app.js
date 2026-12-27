import express from "express";
import { handleError, notFound } from "./errors.js";

// GET  /products               everybody
// POST /products               owner: { name, price, stock }
// PUT  /products/:id/photo     owner: a PNG, JPEG or WebP picture of at most 2 MB
// POST /orders                 { email, items: [{ productId, quantity }] } + header Idempotency-Key
// GET  /orders/:id             owner
// POST /payments/webhook       { id, type: "paid", orderId, amount } + header Shop-Signature
export function createApp({ pool, uploads, adminToken, webhookSecret }) {
    const app = express();
    app.disable("x-powered-by");

    app.use(notFound);
    app.use(handleError);
    return app;
}
