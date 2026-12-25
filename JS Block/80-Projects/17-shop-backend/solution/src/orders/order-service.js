import { createHash } from "node:crypto";
import { inTransaction } from "../database.js";
import { HttpError } from "../errors.js";
import { addJob } from "../jobs/queue.js";

const PAY_WITHIN_SECONDS = 30 * 60;
const COLUMNS = "id, email, status, total";

export async function findOrder(client, id) {
    const { rows: [order] } = await client.query(`SELECT ${COLUMNS} FROM orders WHERE id = $1`, [id]);
    return order;
}

export function createOrder(pool, key, { email, items }) {
    const requestHash = createHash("sha256").update(JSON.stringify({ email, items })).digest("hex");

    return inTransaction(pool, async (client) => {
        // If the same key arrives at the same moment, the second request waits here for the first.
        const { rows: [created] } = await client.query(
            `INSERT INTO orders (email, idempotency_key, request_hash) VALUES ($1, $2, $3)
             ON CONFLICT (idempotency_key) DO NOTHING RETURNING id`,
            [email, key, requestHash]
        );
        if (!created) return findEarlierOrder(client, key, requestHash);

        let total = 0;
        // Always in the same order. Otherwise two orders could wait for each other forever.
        for (const { productId, quantity } of items.toSorted((a, b) => a.productId - b.productId)) {
            const { rows: [product] } = await client.query(
                "UPDATE products SET stock = stock - $2 WHERE id = $1 AND stock >= $2 RETURNING price",
                [productId, quantity]
            );
            if (!product) throw new HttpError(409, `There is not enough of product ${productId}.`);

            await client.query(
                "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)",
                [created.id, productId, quantity, product.price]
            );
            total += product.price * quantity;
        }

        const { rows: [order] } = await client.query(
            `UPDATE orders SET total = $2 WHERE id = $1 RETURNING ${COLUMNS}`,
            [created.id, total]
        );
        // The job is part of the transaction: no order without a job, and no job without an order.
        await addJob(client, "cancel-unpaid", { orderId: order.id }, { delaySeconds: PAY_WITHIN_SECONDS });
        return order;
    });
}

async function findEarlierOrder(client, key, requestHash) {
    const { rows: [{ request_hash: earlierHash, ...order }] } = await client.query(
        `SELECT ${COLUMNS}, request_hash FROM orders WHERE idempotency_key = $1`,
        [key]
    );
    if (earlierHash !== requestHash) throw new HttpError(422, "This key belongs to a different order.");
    return order;
}

export async function cancelUnpaidOrder(client, orderId) {
    const { rowCount } = await client.query(
        "UPDATE orders SET status = 'cancelled' WHERE id = $1 AND status = 'waiting'",
        [orderId]
    );
    if (rowCount === 0) return; // paid, or already cancelled
    await client.query(
        `UPDATE products SET stock = stock + quantity FROM order_items
         WHERE order_id = $1 AND product_id = products.id`,
        [orderId]
    );
}

export async function markAsPaid(client, { orderId, amount }) {
    const { rows: [order] } = await client.query(
        "SELECT status, total FROM orders WHERE id = $1 FOR UPDATE",
        [orderId]
    );
    if (!order) throw new HttpError(404, "This order does not exist.");
    if (order.total !== amount) throw new HttpError(422, "The amount is wrong.");

    if (order.status === "waiting") {
        await client.query("UPDATE orders SET status = 'paid' WHERE id = $1", [orderId]);
        await addJob(client, "send-confirmation", { orderId });
    } else if (order.status === "cancelled") {
        // The money arrived too late. The owner has to send it back.
        await client.query("UPDATE orders SET status = 'needs-refund' WHERE id = $1", [orderId]);
    }
}
