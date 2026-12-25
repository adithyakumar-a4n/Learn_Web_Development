import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { createChatServer } from "./chat-server.js";
import { openHistory } from "./history.js";

let server;
let clients;

beforeEach(async () => {
    clients = [];
    server = createChatServer({ history: openHistory(":memory:"), messagesPerWindow: 5 });
    server.listen(0);
    await once(server, "listening");
});

afterEach(() => {
    for (const client of clients) client.socket.close();
    server.closeAllConnections();
    server.close();
});

// Connects and offers next(type), which waits for the next event of this type.
async function connect(name) {
    const address = `ws://localhost:${server.address().port}/chat?name=${encodeURIComponent(name)}`;
    const socket = new WebSocket(address);
    const events = [];
    const waiting = [];
    socket.addEventListener("message", ({ data }) => {
        events.push(JSON.parse(data));
        waiting.splice(0).forEach((check) => check());
    });
    const client = {
        socket,
        say: (text) => socket.send(JSON.stringify({ text })),
        async next(type) {
            const deadline = AbortSignal.timeout(1000);
            for (;;) {
                const index = events.findIndex((event) => event.type === type);
                if (index >= 0) return events.splice(index, 1)[0];
                await new Promise((resolve, reject) => {
                    waiting.push(resolve);
                    deadline.addEventListener("abort", () => reject(new Error(`No event "${type}"`)));
                });
            }
        }
    };
    clients.push(client);
    await new Promise((resolve, reject) => {
        socket.addEventListener("open", resolve);
        socket.addEventListener("error", () => reject(new Error("Not connected")));
    });
    return client;
}

test("everybody receives a message", async () => {
    const phone = await connect("Phone");
    const laptop = await connect("Laptop");
    phone.say("  Hello!  ");
    for (const client of [phone, laptop]) {
        const { message } = await client.next("message");
        assert.equal(message.name, "Phone");
        assert.equal(message.text, "Hello!");
        assert.ok(message.id && message.sent);
    }
});

test("new visitors receive the earlier messages, oldest first", async () => {
    const phone = await connect("Phone");
    phone.say("one");
    phone.say("two");
    await phone.next("message");
    await phone.next("message");
    const { messages } = await (await connect("Laptop")).next("history");
    assert.deepEqual(messages.map(({ text }) => text), ["one", "two"]);
});

test("shows who is online", async () => {
    const phone = await connect("Phone");
    assert.deepEqual((await phone.next("online")).names, ["Phone"]);
    const laptop = await connect("Laptop");
    assert.deepEqual((await phone.next("online")).names, ["Laptop", "Phone"]);
    laptop.socket.close();
    assert.deepEqual((await phone.next("online")).names, ["Phone"]);
});

test("survives nonsense", async () => {
    const phone = await connect("Phone");
    for (const data of ["nonsense", "null", "{}", '{"text":5}', '{"text":"  "}']) phone.socket.send(data);
    await new Promise((resolve) => setTimeout(resolve, 50));
    const laptop = await connect("Laptop");
    laptop.say("Still here");
    assert.equal((await phone.next("message")).message.text, "Still here");
});

test("stops somebody who writes too much", async () => {
    const phone = await connect("Phone");
    for (let number = 1; number <= 6; number++) phone.say(`message ${number}`);
    await phone.next("too-fast");
    const { messages } = await (await connect("Laptop")).next("history");
    assert.equal(messages.length, 5);
});

test("refuses visitors without a name", async () => {
    await assert.rejects(connect("  "));
});
