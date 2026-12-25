import { createHmac, timingSafeEqual } from "node:crypto";
import express, { Router } from "express";
import { z } from "zod";
import { check } from "../check.js";
import { inTransaction } from "../database.js";
import { HttpError } from "../errors.js";
import { markAsPaid } from "../orders/order-service.js";

const MAX_AGE_SECONDS = 300;

const Event = z.object({
    id: z.string().min(1).max(200),
    type: z.literal("paid"),
    orderId: z.number().int().positive().max(2_147_483_647),
    amount: z.number().int().positive()
});

// The header looks like this: t=1767225600,v1=5f2b…
function hasValidSignature(body, header, secret) {
    const [, time, signature] = /^t=(\d+),v1=([0-9a-f]{64})$/.exec(header ?? "") ?? [];
    if (!time || !Buffer.isBuffer(body)) return false;
    if (Math.abs(Date.now() / 1000 - Number(time)) > MAX_AGE_SECONDS) return false;

    const expected = createHmac("sha256", secret).update(`${time}.`).update(body).digest();
    return timingSafeEqual(Buffer.from(signature, "hex"), expected);
}

export function createWebhookRoute({ pool, webhookSecret }) {
    const router = Router();

    router.post("/", express.raw({ type: "application/json", limit: "20kb" }), async (request, response) => {
        if (!hasValidSignature(request.body, request.headers["shop-signature"], webhookSecret)) {
            throw new HttpError(401, "The signature is wrong.");
        }
        const event = check(Event, JSON.parse(request.body));

        await inTransaction(pool, async (client) => {
            const { rowCount } = await client.query(
                "INSERT INTO payment_events (id) VALUES ($1) ON CONFLICT DO NOTHING",
                [event.id]
            );
            if (rowCount === 1) await markAsPaid(client, event); // otherwise we know this event already
        });
        response.json({ received: true });
    });

    return router;
}
