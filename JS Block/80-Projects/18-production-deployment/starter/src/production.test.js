import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createApp } from "./app.js";
import { readConfig } from "./config.js";
import { openDatabase } from "./database.js";
import { createShutdown } from "./shutdown.js";

async function start(db = openDatabase(":memory:")) {
    const state = { stopping: false };
    const server = createApp({ db, state }).listen(0);
    await once(server, "listening");
    return { db, state, server, address: `http://localhost:${server.address().port}` };
}

test("a wrong configuration stops the start with a clear message", () => {
    assert.throws(() => readConfig({ PORT: "abc" }), /PORT/);
    assert.equal(readConfig({}).PORT, 4000);
});

test("reports its health", async () => {
    const { server, state, address } = await start();
    assert.equal((await fetch(`${address}/health/live`)).status, 200);
    assert.equal((await fetch(`${address}/health/ready`)).status, 200);
    state.stopping = true;
    assert.equal((await fetch(`${address}/health/ready`)).status, 503);
    server.close();
});

test("sends protective headers and a request id", async () => {
    const { server, address } = await start();
    const { headers } = await fetch(`${address}/health/live`);
    assert.ok(headers.get("strict-transport-security"));
    assert.equal(headers.get("x-content-type-options"), "nosniff");
    assert.match(headers.get("x-request-id"), /^[0-9a-f-]{36}$/);
    server.close();
});

test("logs requests without secrets", async (t) => {
    const lines = [];
    t.mock.method(console, "log", (line) => lines.push(line));
    const { server, address } = await start();
    const response = await fetch(`${address}/register?token=secret-in-address`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "adithya@example.com", password: "monsoon-in-july" })
    });
    await response.text();
    server.close();
    await once(server, "close");

    const entry = lines.map((line) => JSON.parse(line)).find(({ message }) => message === "request");
    assert.equal(entry.status, 201);
    assert.equal(entry.requestId, response.headers.get("x-request-id"));
    assert.doesNotMatch(lines.join(), /monsoon|adithya@|secret-in-address/);
});

test("finishes open requests before it stops", async () => {
    const { server, state, db, address } = await start();
    const exited = new Promise((resolve) => {
        const shutdown = createShutdown({ server, db, state, exit: resolve });
        server.once("request", () => shutdown("test")); // in the middle of the request below
    });
    const response = await fetch(`${address}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "adithya@example.com", password: "monsoon-in-july" })
    });
    assert.equal(response.status, 201);
    assert.equal(await exited, 0);
    await assert.rejects(fetch(address));
});

test("a backup of a running database can be read again", async () => {
    const folder = await mkdtemp(path.join(os.tmpdir(), "backup-"));
    const file = path.join(folder, "tasks.db");
    const db = openDatabase(file);
    db.exec("INSERT INTO users (email, password_hash) VALUES ('a@example.com', 'x')");
    db.exec("INSERT INTO tasks (user_id, text) VALUES (1, 'Buy rice')");

    const run = () => spawnSync(process.execPath, ["scripts/backup.js", path.join(folder, "copies", "copy.db")], {
        cwd: new URL("..", import.meta.url),
        env: { ...process.env, DATABASE_FILE: file },
        encoding: "utf8"
    });
    assert.match(run().stdout, /ok, 1 tasks/);
    assert.equal(run().status, 1); // never overwrites an older copy

    db.close();
    await rm(folder, { recursive: true });
});
