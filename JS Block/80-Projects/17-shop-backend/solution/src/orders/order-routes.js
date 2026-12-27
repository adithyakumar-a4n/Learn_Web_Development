import { Router } from "express";
import { z } from "zod";
import { check } from "../check.js";
import { HttpError } from "../errors.js";
import { createOrder, findOrder } from "./order-service.js";

const Id = z.number().int().positive().max(2_147_483_647);
const Key = z.object({ "idempotency-key": z.string().min(8).max(100) });
const NewOrder = z.object({
    email: z.email().max(200),
    items: z.array(z.object({ productId: Id, quantity: z.number().int().min(1).max(100) })).min(1).max(50)
}).refine(({ items }) => new Set(items.map((item) => item.productId)).size === items.length,
    "List each product only once.");

export function createOrderRoutes({ pool, owner }) {
    const router = Router();

    router.post("/", async (request, response) => {
        const { "idempotency-key": key } = check(Key, request.headers);
        const order = await createOrder(pool, key, check(NewOrder, request.body));
        response.status(201).json(order);
    });

    router.get("/:id", owner, async (request, response) => {
        const { id } = check(z.object({ id: z.coerce.number().pipe(Id) }), request.params);
        const order = await findOrder(pool, id);
        if (!order) throw new HttpError(404, "This order does not exist.");
        response.json(order);
    });

    return router;
}
