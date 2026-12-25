import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createApp } from "./app.js";
import { openStore } from "./store.js";

let store;
let server;
let address;

beforeEach(async () => {
    store = openStore(":memory:");
    server = createApp({ store, createLimit: 5 }).listen(0);
    await once(server, "listening");
    address = `http://localhost:${server.address().port}`;
});

afterEach(() => server.close());

const shorten = (body) => fetch(`${address}/links`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
});
const visit = (code) => fetch(`${address}/${code}`, { redirect: "manual" });

test("shortens an address and forwards visitors", async () => {
    const response = await shorten({ url: "https://example.com/a?b=1" });
    assert.equal(response.status, 201);
    const { code, short } = await response.json();
    assert.match(code, /^[a-zA-Z0-9]{7}$/);
    assert.ok(short.endsWith(`/${code}`));

    const answer = await visit(code);
    assert.equal(answer.status, 302);
    assert.equal(answer.headers.get("location"), "https://example.com/a?b=1");
});

test("accepts a code of your choice, but only once", async () => {
    assert.equal((await shorten({ url: "https://example.com", code: "monsoon" })).status, 201);
    assert.equal((await shorten({ url: "https://example.org", code: "monsoon" })).status, 409);
    assert.equal((await visit("monsoon")).headers.get("location"), "https://example.com/");
});

for (const [reason, body] of [
    ["a script", { url: "javascript:alert(1)" }],
    ["text", { url: "hello" }],
    ["a missing address", {}],
    ["a strange code", { url: "https://example.com", code: "../admin" }],
    ["a reserved code", { url: "https://example.com", code: "links" }]
]) {
    test(`refuses ${reason}`, async () => {
        assert.equal((await shorten(body)).status, 422);
    });
}

test("refuses its own addresses, which would go round in a circle", async () => {
    assert.equal((await shorten({ url: `${address}/monsoon` })).status, 422);
});

test("answers 404 for unknown codes", async () => {
    assert.equal((await visit("nothing")).status, 404);
    assert.equal((await fetch(`${address}/links/nothing`)).status, 404);
});

test("counts the visits of each day", async () => {
    await shorten({ url: "https://example.com", code: "monsoon" });
    await visit("monsoon");
    await visit("monsoon");
    store.saveVisits();

    const stats = await (await fetch(`${address}/links/monsoon`)).json();
    assert.equal(stats.visits, 2);
    assert.deepEqual(stats.days, [{ day: new Date().toISOString().slice(0, 10), visits: 2 }]);
});

test("does not ask the database twice for a popular code", async () => {
    await shorten({ url: "https://example.com", code: "monsoon" });
    await visit("monsoon");
    const before = store.reads;
    await visit("monsoon");
    assert.equal(store.reads, before);
});

test("limits how many links one address creates", async () => {
    for (let number = 0; number < 5; number++) await shorten({ url: "https://example.com" });
    assert.equal((await shorten({ url: "https://example.com" })).status, 429);
});
