import express from "express";
import { checkPassword, hashPassword } from "./password.js";
import { createSession, deleteSession, findSession } from "./sessions.js";

const users = new Map();
const COOKIE = { httpOnly: true, secure: true, sameSite: "lax", path: "/" };
const dummyHash = await hashPassword("nobody has this password");

const app = express();
app.use(express.json({ limit: "10kb" }));

app.use((request, response, next) => {
    const pair = (request.headers.cookie ?? "").split("; ").find((part) => part.startsWith("session="));
    request.token = pair?.slice("session=".length);
    const session = request.token && findSession(request.token);
    request.user = session && users.get(session.userId);
    next();
});

function readLogin(body) {
    const { email, password } = body ?? {};
    if (typeof email !== "string" || typeof password !== "string" || password.length > 200) return null;
    return { email: email.trim().toLowerCase(), password };
}

app.post("/register", async (request, response) => {
    const login = readLogin(request.body);
    if (!login?.email.includes("@") || login.password.length < 12) {
        return response.status(422).json({ error: "An email and at least 12 characters, please" });
    }
    if (users.has(login.email)) return response.status(409).json({ error: "Please log in" });
    users.set(login.email, { email: login.email, hash: await hashPassword(login.password) });
    response.status(201).json({ email: login.email });
});

app.post("/login", async (request, response) => {
    const login = readLogin(request.body);
    const user = login && users.get(login.email);
    const correct = await checkPassword(login?.password ?? "", user?.hash ?? dummyHash);
    if (!user || !correct) {
        return response.status(401).json({ error: "The email or the password is wrong" });
    }
    const { token, maxAge } = createSession(user.email);
    response.cookie("session", token, { ...COOKIE, maxAge });
    response.json({ email: user.email });
});

app.post("/logout", (request, response) => {
    if (request.token) deleteSession(request.token);
    response.clearCookie("session", COOKIE);
    response.status(204).end();
});

app.get("/me", (request, response) => {
    if (!request.user) return response.status(401).json({ error: "Please log in" });
    response.json({ email: request.user.email });
});

app.listen(4000, () => console.log("Ready"));
