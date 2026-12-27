import { randomUUID } from "node:crypto";
import { rm, writeFile } from "node:fs/promises";
import path from "node:path";
import express, { Router } from "express";
import { z } from "zod";
import { check } from "../check.js";
import { HttpError } from "../errors.js";

const Id = z.object({ id: z.coerce.number().int().positive().max(2_147_483_647) });
const NewProduct = z.object({
    name: z.string().trim().min(1).max(200),
    price: z.number().int().positive().max(100_000_000),
    stock: z.number().int().min(0).max(1_000_000)
});

// The first bytes show what a file really is. Its name and Content-Type can lie.
function detectPicture(bytes) {
    if (bytes.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") return ".png";
    if (bytes.subarray(0, 3).toString("hex") === "ffd8ff") return ".jpg";
    if (bytes.toString("latin1", 0, 4) === "RIFF" && bytes.toString("latin1", 8, 12) === "WEBP") return ".webp";
    return null;
}

const toProduct = ({ photo, ...product }) => ({ ...product, photo: photo && `/photos/${photo}` });

export function createProductRoutes({ pool, uploads, owner }) {
    const router = Router();

    router.get("/", async (request, response) => {
        const { rows } = await pool.query("SELECT id, name, price, stock, photo FROM products ORDER BY id LIMIT 100");
        response.json(rows.map(toProduct));
    });

    router.post("/", owner, async (request, response) => {
        const { name, price, stock } = check(NewProduct, request.body);
        const { rows: [product] } = await pool.query(
            "INSERT INTO products (name, price, stock) VALUES ($1, $2, $3) RETURNING id, name, price, stock, photo",
            [name, price, stock]
        );
        response.status(201).json(toProduct(product));
    });

    const readPicture = express.raw({ type: "image/*", limit: "2mb" });

    router.put("/:id/photo", owner, readPicture, async (request, response) => {
        const { id } = check(Id, request.params);
        const ending = Buffer.isBuffer(request.body) && detectPicture(request.body);
        if (!ending) throw new HttpError(415, "Please send a PNG, JPEG or WebP picture.");

        const { rows: [before] } = await pool.query("SELECT photo FROM products WHERE id = $1", [id]);
        if (!before) throw new HttpError(404, "This product does not exist.");

        const photo = randomUUID() + ending; // never a name that the visitor chose
        await writeFile(path.join(uploads, photo), request.body, { flag: "wx" });
        const { rows: [product] } = await pool.query(
            "UPDATE products SET photo = $2 WHERE id = $1 RETURNING id, name, price, stock, photo",
            [id, photo]
        );
        if (before.photo) await rm(path.join(uploads, before.photo), { force: true });
        response.json(toProduct(product));
    });

    return router;
}
