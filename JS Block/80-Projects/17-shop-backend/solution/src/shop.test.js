import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomUUID } from "node:crypto";
import { once } from "node:events";
import { mkdtemp, readdir, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { createApp } from "./app.js";
import { createTables, openDatabase } from "./database.js";
import { runNextJob } from "./jobs/queue.js";
import { createHandlers } from "./jobs/handlers.js";

const SECRET = "webhook-secret-for-tests";
const ADMIN = { authorization: "Bearer admin-token-for-tests" };
const SCHEMA = "shop_test"; // the tests have their own schema, your data stays untouched
const PNG = Buffer.from("89504e470d0a1a0a0000000d49484452", "hex");

let pool;
let server;
let address;
let uploads;
let emails;

before(async () => {
    pool = openDatabase(process.env.DATABASE_URL, { schema: SCHEMA });
    await pool.query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE; CREATE SCHEMA ${SCHEMA}`);
    await createTables(pool);
    uploads = await mkdtemp(path.join(os.tmpdir(), "shop-"));
    const app = createApp({ pool, uploads, adminToken: "admin-token-for-tests", webhookSecret: SECRET });
    server = app.listen(0);
    await once(server, "listening");
    address = `http://localhost:${server.address().port}`;
});

beforeEach(async () => {
    emails = [];
    await pool.query("TRUNCATE products, orders, order_items, payment_events, jobs RESTART IDENTITY CASCADE");
});

after(async () => {
    server?.close();
    if (uploads) await rm(uploads, { recursive: true });
    await pool?.query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE`);
    await pool?.end();
});

async function send(method, path, body, headers = {}) {
    const response = await fetch(address + path, {
        method,
        headers: { "Content-Type": "application/json", ...headers },
        body: Buffer.isBuffer(body) ? body : JSON.stringify(body)
    });
    const text = await response.text();
    return { status: response.status, data: text ? JSON.parse(text) : null };
}

const addProduct = async (name, price, stock) =>
    (await send("POST", "/products", { name, price, stock }, ADMIN)).data;
const order = (items, key = randomUUID()) =>
    send("POST", "/orders", { email: "adithya@example.com", items }, { "Idempotency-Key": key });
const getStock = async (id) => (await pool.query("SELECT stock FROM products WHERE id = $1", [id])).rows[0].stock;
const getStatus = async (id) => (await send("GET", `/orders/${id}`, undefined, ADMIN)).data.status;

function pay(event, secret = SECRET) {
    const body = Buffer.from(JSON.stringify(event));
    const time = Math.floor(Date.now() / 1000);
    const signature = createHmac("sha256", secret).update(`${time}.`).update(body).digest("hex");
    return send("POST", "/payments/webhook", body, { "Shop-Signature": `t=${time},v1=${signature}` });
}

async function runJobs() {
    const handlers = createHandlers({ sendEmail: async (email) => emails.push(email) });
    while (await runNextJob(pool, handlers));
}

test("only the shop owner adds products", async () => {
    assert.equal((await send("POST", "/products", { name: "Tea", price: 12000, stock: 5 })).status, 401);
    const tea = await addProduct("Tea", 12000, 5);
    assert.deepEqual((await send("GET", "/products")).data, [{ ...tea, photo: null }]);
});

test("an order reduces the stock and uses the prices of the shop", async () => {
    const tea = await addProduct("Tea", 12000, 5);
    const rice = await addProduct("Rice", 8050, 5);
    const { status, data } = await order([
        { productId: tea.id, quantity: 2, price: 1 },
        { productId: rice.id, quantity: 1 }
    ]);
    assert.equal(status, 201);
    assert.equal(data.total, 32050);
    assert.equal(data.status, "waiting");
    assert.equal(await getStock(tea.id), 3);
});

test("a failed order changes nothing", async () => {
    const tea = await addProduct("Tea", 12000, 5);
    const rice = await addProduct("Rice", 8000, 1);
    const { status } = await order([{ productId: tea.id, quantity: 1 }, { productId: rice.id, quantity: 2 }]);
    assert.equal(status, 409);
    assert.equal(await getStock(tea.id), 5);
    assert.equal((await pool.query("SELECT * FROM orders")).rowCount, 0);
});

test("two buyers cannot get the last piece", async () => {
    const tea = await addProduct("Tea", 12000, 1);
    const answers = await Promise.all(Array.from({ length: 8 }, () => order([{ productId: tea.id, quantity: 1 }])));
    assert.equal(answers.filter(({ status }) => status === 201).length, 1);
    assert.equal(answers.filter(({ status }) => status === 409).length, 7);
    assert.equal(await getStock(tea.id), 0);
});

test("the same key never orders twice", async () => {
    const tea = await addProduct("Tea", 12000, 5);
    const items = [{ productId: tea.id, quantity: 1 }];
    const answers = await Promise.all([order(items, "key-12345"), order(items, "key-12345"), order(items, "key-12345")]);
    assert.equal(new Set(answers.map(({ data }) => data.id)).size, 1);
    assert.equal(await getStock(tea.id), 4);

    const other = await order([{ productId: tea.id, quantity: 3 }], "key-12345");
    assert.equal(other.status, 422);
});

test("a payment confirms the order with one email", async () => {
    const tea = await addProduct("Tea", 12000, 5);
    const { data } = await order([{ productId: tea.id, quantity: 1 }]);
    const event = { id: "event-1", type: "paid", orderId: data.id, amount: 12000 };

    assert.equal((await pay(event)).status, 200);
    assert.equal((await pay(event)).status, 200); // payment services send events again
    assert.equal(await getStatus(data.id), "paid");

    await runJobs();
    assert.equal(emails.length, 1);
    assert.equal(emails[0].to, "adithya@example.com");
});

test("refuses payments with a wrong signature or amount", async () => {
    const tea = await addProduct("Tea", 12000, 5);
    const { data } = await order([{ productId: tea.id, quantity: 1 }]);
    const event = { id: "event-1", type: "paid", orderId: data.id, amount: 12000 };

    assert.equal((await pay(event, "another secret")).status, 401);
    assert.equal((await pay({ ...event, amount: 1 })).status, 422);
    assert.equal(await getStatus(data.id), "waiting");
});

test("an unpaid order is cancelled and returns the stock", async () => {
    const tea = await addProduct("Tea", 12000, 5);
    const { data } = await order([{ productId: tea.id, quantity: 2 }]);
    await runJobs();
    assert.equal(await getStatus(data.id), "waiting"); // too early

    await pool.query("UPDATE jobs SET run_at = now()");
    await runJobs();
    assert.equal(await getStatus(data.id), "cancelled");
    assert.equal(await getStock(tea.id), 5);
});

test("a failing job is tried again later, and its changes are taken back", async () => {
    await pool.query("INSERT INTO jobs (kind, data) VALUES ('broken', '{}')");
    const handlers = {
        broken: async (data, client) => {
            await client.query("INSERT INTO products (name, price, stock) VALUES ('Ghost', 1, 1)");
            await client.query("SELECT 1 / 0");
        }
    };
    assert.equal(await runNextJob(pool, handlers, { report() {} }), true);
    const { rows: [job] } = await pool.query("SELECT attempts, failed, run_at > now() AS later FROM jobs");
    assert.deepEqual(job, { attempts: 1, failed: false, later: true });
    assert.equal((await pool.query("SELECT * FROM products")).rowCount, 0);
});

test("saves real pictures only", async () => {
    const tea = await addProduct("Tea", 12000, 5);
    const upload = (body, headers = ADMIN) =>
        send("PUT", `/products/${tea.id}/photo`, body, { ...headers, "Content-Type": "image/png" });

    assert.equal((await upload(PNG, {})).status, 401);
    assert.equal((await upload(Buffer.from("<script>"))).status, 415);
    assert.equal((await upload(Buffer.alloc(3 * 1024 * 1024))).status, 413);

    const { status, data } = await upload(PNG);
    assert.equal(status, 200);
    const photo = await fetch(address + data.photo);
    assert.equal(photo.headers.get("content-type"), "image/png");
    assert.equal((await readdir(uploads)).length, 1);
});
