import { randomInt } from "node:crypto";
import express from "express";
import { z } from "zod";
import { createLimiter } from "./limiter.js";

const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789"; // without 0, O, 1, I and l
const RESERVED = ["links"];

const NewLink = z.object({
    url: z.url({ protocol: /^https?$/, error: "Please enter an address with http:// or https://" }).max(2000),
    code: z.string()
        .regex(/^[a-zA-Z0-9-]{4,30}$/, "Please use 4 to 30 letters, digits or hyphens")
        .refine((code) => !RESERVED.includes(code.toLowerCase()), "This code is reserved")
        .optional()
});

const createCode = () => Array.from({ length: 7 }, () => LETTERS[randomInt(LETTERS.length)]).join("");
const fail = (response, status, message) => response.status(status).json({ error: { message } });

export function createApp({ store, createLimit = 20 }) {
    const app = express();
    app.disable("x-powered-by");
    app.use(express.json({ limit: "10kb" }));

    const allow = createLimiter({ limit: createLimit, windowMs: 60 * 60 * 1000 });

    app.post("/links", (request, response) => {
        const result = NewLink.safeParse(request.body);
        if (!result.success) return fail(response, 422, result.error.issues[0].message);

        const url = new URL(result.data.url);
        if (url.host === request.host) return fail(response, 422, "This address is already short.");
        if (!allow(request.ip)) return fail(response, 429, "Too many new links. Please try again later.");

        // A random code is almost never taken. If it is, try another one.
        let code = result.data.code ?? createCode();
        while (!store.add(code, url.href)) {
            if (result.data.code) return fail(response, 409, "This code is taken.");
            code = createCode();
        }
        response.status(201).json({ code, url: url.href, short: `${request.protocol}://${request.host}/${code}` });
    });

    app.get("/links/:code", (request, response) => {
        const stats = store.stats(request.params.code);
        if (!stats) return fail(response, 404, "This link does not exist.");
        response.json(stats);
    });

    app.get("/:code", (request, response) => {
        const url = store.find(request.params.code);
        if (!url) return fail(response, 404, "This link does not exist.");
        store.countVisit(request.params.code);
        // 302 and no-store: browsers ask again next time, so every visit is counted.
        response.set("Cache-Control", "no-store").redirect(302, url);
    });

    app.use((request, response) => fail(response, 404, "This address does not exist."));
    app.use((error, request, response, next) => {
        if (response.headersSent) return next(error);
        if (error.status >= 400 && error.status < 500) return fail(response, error.status, "Please check the request.");
        console.error(error);
        fail(response, 500, "Something went wrong.");
    });
    return app;
}
