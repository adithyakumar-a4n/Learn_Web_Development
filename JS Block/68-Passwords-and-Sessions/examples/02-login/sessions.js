import { createHash, randomBytes } from "node:crypto";

const LIFETIME = 7 * 24 * 60 * 60 * 1000;
const sessions = new Map();
const hash = (token) => createHash("sha256").update(token).digest("hex");

export function createSession(userId) {
    const token = randomBytes(32).toString("base64url");
    sessions.set(hash(token), { userId, expires: Date.now() + LIFETIME });
    return { token, maxAge: LIFETIME };
}

export function findSession(token) {
    const session = sessions.get(hash(token));
    if (!session || session.expires < Date.now()) return undefined;
    return session;
}

export function deleteSession(token) {
    sessions.delete(hash(token));
}
