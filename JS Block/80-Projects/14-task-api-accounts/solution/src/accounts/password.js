import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);
const OPTIONS = { N: 2 ** 17, r: 8, p: 1, maxmem: 256 * 1024 * 1024 };

export async function hashPassword(password) {
    const salt = randomBytes(16);
    const key = await derive(password, salt, 64, OPTIONS);
    return `${salt.toString("base64")}:${key.toString("base64")}`;
}

export async function checkPassword(password, stored) {
    const [salt, key] = stored.split(":").map((part) => Buffer.from(part, "base64"));
    const candidate = await derive(password, salt, key.length, OPTIONS);
    return timingSafeEqual(candidate, key);
}
