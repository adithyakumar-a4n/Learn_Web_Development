import { after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createApp } from "../app.js";
import { openDatabase } from "../database.js";

const db = openDatabase(":memory:");
let server;
let address;

beforeEach(async () => {
    server?.close();
    db.exec("DELETE FROM users"); // deletes the sessions and tasks too
    server = createApp({ db, loginLimit: 4 }).listen(0);
    await once(server, "listening");
    address = `http://localhost:${server.address().port}`;
});
after(() => server.close());

const PASSWORD = "monsoon-in-july";

// Each visitor keeps their own cookie, like a browser.
function createVisitor(email) {
    let cookie = "";
    const visitor = {
        get cookie() { return cookie; },
        set cookie(value) { cookie = value; },
        async send(method, path, body) {
            const response = await fetch(address + path, {
                method,
                headers: { "Content-Type": "application/json", cookie },
                body: JSON.stringify(body)
            });
            const received = response.headers.get("set-cookie");
            if (received) cookie = received.split(";")[0];
            const text = await response.text();
            return { status: response.status, data: text ? JSON.parse(text) : null, received };
        },
        login: (password = PASSWORD) => visitor.send("POST", "/login", { email, password }),
        async join() {
            await visitor.send("POST", "/register", { email, password: PASSWORD });
            await visitor.login();
            return visitor;
        }
    };
    return visitor;
}

test("registers and logs in", async () => {
    const visitor = createVisitor("adithya@example.com");
    const account = { email: " Adithya@Example.com ", password: PASSWORD };
    assert.equal((await visitor.send("POST", "/register", account)).status, 201);

    const login = await visitor.login();
    assert.equal(login.status, 200);
    for (const word of ["HttpOnly", "Secure", "SameSite=Lax"]) assert.match(login.received, new RegExp(word));
    assert.equal((await visitor.send("GET", "/me")).data.email, "adithya@example.com");
});

test("refuses short passwords and a used email", async () => {
    const visitor = createVisitor("adithya@example.com");
    const register = (password) => visitor.send("POST", "/register", { email: "adithya@example.com", password });
    assert.equal((await register("short")).status, 422);
    assert.equal((await register(PASSWORD)).status, 201);
    assert.equal((await register(PASSWORD)).status, 409);
});

test("gives the same answer for a wrong password and an unknown email", async () => {
    await createVisitor("adithya@example.com").join();
    const wrong = await createVisitor("adithya@example.com").login("not-the-password");
    const unknown = await createVisitor("nobody@example.com").login();
    assert.equal(wrong.status, 401);
    assert.equal(unknown.status, 401);
    assert.deepEqual(wrong.data, unknown.data);
});

test("asks visitors to log in", async () => {
    assert.equal((await createVisitor("").send("GET", "/tasks")).status, 401);
    assert.equal((await createVisitor("").send("POST", "/tasks", { text: "Rice" })).status, 401);
});

test("nobody can reach the tasks of another account", async () => {
    const owner = await createVisitor("adithya@example.com").join();
    const other = await createVisitor("other@example.com").join();
    const { data: task } = await owner.send("POST", "/tasks", { text: "Buy rice" });

    assert.equal((await other.send("GET", "/tasks")).data.total, 0);
    assert.equal((await other.send("GET", `/tasks/${task.id}`)).status, 404);
    assert.equal((await other.send("PATCH", `/tasks/${task.id}`, { done: true })).status, 404);
    assert.equal((await other.send("DELETE", `/tasks/${task.id}`)).status, 404);
    assert.deepEqual((await owner.send("GET", `/tasks/${task.id}`)).data, task);
});

test("an old cookie does not work after logging out", async () => {
    const visitor = await createVisitor("adithya@example.com").join();
    const { cookie } = visitor;
    assert.equal((await visitor.send("POST", "/logout")).status, 204);
    visitor.cookie = cookie;
    assert.equal((await visitor.send("GET", "/me")).status, 401);
});

test("the database contains neither passwords nor session tokens", async () => {
    const visitor = await createVisitor("adithya@example.com").join();
    const token = visitor.cookie.split("=")[1];
    const saved = JSON.stringify([db.prepare("SELECT * FROM users").all(), db.prepare("SELECT * FROM sessions").all()]);
    assert.ok(!saved.includes(PASSWORD));
    assert.ok(!saved.includes(token));
});

test("stops too many attempts for one account", async () => {
    const visitor = createVisitor("adithya@example.com");
    for (let attempt = 0; attempt < 4; attempt++) assert.equal((await visitor.login("wrong")).status, 401);
    assert.equal((await visitor.login()).status, 429);
    assert.equal((await createVisitor("other@example.com").login()).status, 401);
});
