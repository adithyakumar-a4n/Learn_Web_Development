import { after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createApp } from "./app.js";
import { openDatabase } from "./database.js";

const db = openDatabase(":memory:");
const server = createApp({ db }).listen(0);
await once(server, "listening");
const address = `http://localhost:${server.address().port}`;

beforeEach(() => db.exec("DELETE FROM tasks"));
after(() => server.close());

let cookie; // the browser would keep it for us

async function send(method, path, body) {
    const response = await fetch(address + path, {
        method,
        headers: { "Content-Type": "application/json", ...(cookie && { cookie }) },
        body: typeof body === "string" ? body : JSON.stringify(body)
    });
    cookie ??= response.headers.get("set-cookie")?.split(";")[0];
    const text = await response.text();
    return { status: response.status, data: text ? JSON.parse(text) : null };
}

const login = { email: "adithya@example.com", password: "monsoon-in-july" };
await send("POST", "/register", login);
await send("POST", "/login", login);

test("creates and returns a task", async () => {
    const created = await send("POST", "/tasks", { text: " Buy rice " });
    assert.equal(created.status, 201);
    assert.equal(created.data.text, "Buy rice");
    assert.equal(created.data.done, false);

    const found = await send("GET", `/tasks/${created.data.id}`);
    assert.deepEqual(found.data, created.data);
});

test("lists tasks in pages, and filters them", async () => {
    for (const text of ["a", "b", "c"]) await send("POST", "/tasks", { text });
    const [first] = (await send("GET", "/tasks")).data.data;
    await send("PATCH", `/tasks/${first.id}`, { done: true });

    const page = (await send("GET", "/tasks?limit=2&page=2")).data;
    assert.deepEqual(page.data.map((task) => task.text), ["c"]);
    assert.equal(page.total, 3);
    assert.equal(page.pages, 2);
    assert.equal((await send("GET", "/tasks?done=false")).data.total, 2);
    assert.equal((await send("GET", "/tasks?done=true")).data.data[0].text, "a");
});

test("changes only the given fields", async () => {
    const { data: task } = await send("POST", "/tasks", { text: "Buy rice" });
    const changed = await send("PATCH", `/tasks/${task.id}`, { done: true });
    assert.deepEqual(changed.data, { ...task, done: true });
});

test("deletes a task", async () => {
    const { data: task } = await send("POST", "/tasks", { text: "Buy rice" });
    assert.equal((await send("DELETE", `/tasks/${task.id}`)).status, 204);
    assert.equal((await send("DELETE", `/tasks/${task.id}`)).status, 404);
});

for (const [reason, method, path, body, status] of [
    ["an empty text", "POST", "/tasks", { text: " " }, 422],
    ["a wrong type", "POST", "/tasks", { text: 5 }, 422],
    ["a change without fields", "PATCH", "/tasks/1", {}, 422],
    ["broken JSON", "POST", "/tasks", "{oops", 400],
    ["a wrong id", "GET", "/tasks/abc", undefined, 422],
    ["a limit above 100", "GET", "/tasks?limit=1000", undefined, 422],
    ["a missing task", "GET", "/tasks/999", undefined, 404],
    ["an unknown address", "GET", "/nothing", undefined, 404]
]) {
    test(`answers ${status} for ${reason}`, async () => {
        const response = await send(method, path, body);
        assert.equal(response.status, status);
        assert.equal(typeof response.data.error.message, "string");
    });
}
