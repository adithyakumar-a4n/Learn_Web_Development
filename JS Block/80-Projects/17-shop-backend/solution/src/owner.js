import { createHash, timingSafeEqual } from "node:crypto";
import { HttpError } from "./errors.js";

const hash = (text) => createHash("sha256").update(text).digest();

export function mustBeOwner(token) {
    const expected = hash(`Bearer ${token}`);
    return (request, response, next) => {
        const received = hash(request.headers.authorization ?? "");
        if (!timingSafeEqual(received, expected)) throw new HttpError(401, "Only the owner may do this.");
        next();
    };
}
