import { after, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { DatabaseSync } from "node:sqlite";
import { createApp } from "./app.js";

const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE dishes (id INTEGER PRIMARY KEY, name TEXT NOT NULL, price INTEGER NOT NULL)");

const server = createApp({ db }).listen(0);
await once(server, "listening");
const address = `http://localhost:${server.address().port}`;

beforeEach(() => db.exec("DELETE FROM dishes"));
after(() => server.close());

const post = (body) => fetch(`${address}/dishes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
});

test("a new dish appears in the list", async () => {
    const created = await post({ name: "Dosa", price: 60 });
    assert.equal(created.status, 201);

    const list = await (await fetch(`${address}/dishes`)).json();
    assert.equal(list.length, 1);
    assert.equal(list[0].name, "Dosa");
});

for (const [reason, body] of [
    ["no name", { price: 60 }],
    ["a negative price", { name: "Dosa", price: -1 }],
    ["a price as text", { name: "Dosa", price: "60" }]
]) {
    test(`refuses ${reason}`, async () => {
        assert.equal((await post(body)).status, 422);
        assert.equal(db.prepare("SELECT count(*) AS n FROM dishes").get().n, 0);
    });
}
