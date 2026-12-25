import { createHash, randomBytes } from "node:crypto";

const LIFETIME = 7 * 24 * 60 * 60 * 1000;

// Only the hash of a token is stored. A stolen database opens no session.
const hashToken = (token) => createHash("sha256").update(token).digest("hex");

export function createAccountRepository(db) {
    const createUser = db.prepare(`
        INSERT INTO users (email, password_hash) VALUES (?, ?)
        ON CONFLICT (email) DO NOTHING RETURNING id, email
    `);
    const findUser = db.prepare("SELECT id, email, password_hash AS passwordHash FROM users WHERE email = ?");
    const createSession = db.prepare("INSERT INTO sessions (token_hash, user_id, expires) VALUES (?, ?, ?)");
    const findSession = db.prepare(`
        SELECT users.id, users.email FROM sessions JOIN users ON users.id = sessions.user_id
        WHERE token_hash = ? AND expires > ?
    `);
    const deleteSession = db.prepare("DELETE FROM sessions WHERE token_hash = ?");
    const deleteOldSessions = db.prepare("DELETE FROM sessions WHERE expires <= ?");

    return {
        createUser: (email, passwordHash) => createUser.get(email, passwordHash),
        findUser: (email) => findUser.get(email),

        createSession(userId) {
            deleteOldSessions.run(Date.now());
            const token = randomBytes(32).toString("base64url");
            createSession.run(hashToken(token), userId, Date.now() + LIFETIME);
            return { token, maxAge: LIFETIME };
        },
        findUserBySession: (token) => findSession.get(hashToken(token), Date.now()),
        deleteSession: (token) => deleteSession.run(hashToken(token))
    };
}
