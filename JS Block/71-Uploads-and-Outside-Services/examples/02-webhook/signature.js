import { createHmac, timingSafeEqual } from "node:crypto";

export const sign = (body, secret) => createHmac("sha256", secret).update(body).digest("hex");

export function isGenuine(body, signature, secret) {
    const expected = Buffer.from(sign(body, secret));
    const received = Buffer.from(String(signature));
    return expected.length === received.length && timingSafeEqual(expected, received);
}
