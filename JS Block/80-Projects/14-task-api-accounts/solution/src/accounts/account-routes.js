import { Router } from "express";
import { z } from "zod";
import { check } from "../check.js";
import { HttpError } from "../errors.js";
import { createLimiter } from "./limiter.js";
import { checkPassword, hashPassword } from "./password.js";

const COOKIE = { httpOnly: true, secure: true, sameSite: "lax", path: "/" };

const Email = z.string().trim().toLowerCase().pipe(z.email("Please enter an email address"));
const NewAccount = z.object({
    email: Email,
    password: z.string().min(12, "Please use at least 12 characters").max(200)
});
const Login = z.object({ email: Email, password: z.string().max(200) });

function readToken(request) {
    const parts = (request.headers.cookie ?? "").split("; ");
    return parts.find((part) => part.startsWith("session="))?.slice("session=".length);
}

// Runs before all routes and finds out who sent the request.
export const findVisitor = (accounts) => (request, response, next) => {
    request.token = readToken(request);
    request.user = request.token && accounts.findUserBySession(request.token);
    next();
};

export function mustBeLoggedIn(request, response, next) {
    if (!request.user) throw new HttpError(401, "Please log in.");
    next();
}

export function createAccountRoutes(accounts, { loginLimit = 10 } = {}) {
    const router = Router();
    const allow = createLimiter({ limit: loginLimit, windowMs: 15 * 60 * 1000 });

    // Checked when the email is unknown, so that both answers take equally long.
    const dummyHash = hashPassword("nobody has this password");

    router.post("/register", async (request, response) => {
        const { email, password } = check(NewAccount, request.body);
        const user = accounts.createUser(email, await hashPassword(password));
        if (!user) throw new HttpError(409, "This email has an account. Please log in.");
        response.status(201).json(user);
    });

    router.post("/login", async (request, response) => {
        const { email, password } = check(Login, request.body);
        if (!allow(`${request.ip} ${email}`)) {
            throw new HttpError(429, "Too many attempts. Please try again in 15 minutes.");
        }

        const user = accounts.findUser(email);
        const correct = await checkPassword(password, user?.passwordHash ?? await dummyHash);
        if (!user || !correct) throw new HttpError(401, "The email or the password is wrong.");

        const { token, maxAge } = accounts.createSession(user.id);
        response.cookie("session", token, { ...COOKIE, maxAge });
        response.json({ id: user.id, email: user.email });
    });

    router.post("/logout", (request, response) => {
        if (request.token) accounts.deleteSession(request.token);
        response.clearCookie("session", COOKIE);
        response.status(204).end();
    });

    router.get("/me", mustBeLoggedIn, (request, response) => response.json(request.user));

    return router;
}
