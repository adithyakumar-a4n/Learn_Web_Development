import test, { mock } from "node:test";
import assert from "node:assert/strict";
import { debounce } from "./debounce.js";
import { Emitter } from "./emitter.js";
import { map } from "./map.js";
import { SmallPromise } from "./small-promise.js";

test("map: calls the function with value, index and list", () => {
    const list = ["a", "b"];
    const calls = [];
    const result = map(list, (...values) => {
        calls.push(values);
        return values[0].toUpperCase();
    });
    assert.deepEqual(result, ["A", "B"]);
    assert.deepEqual(calls, [["a", 0, list], ["b", 1, list]]);
    assert.deepEqual(list, ["a", "b"]);
});

test("debounce: runs once with the last values", (t) => {
    t.mock.timers.enable({ apis: ["setTimeout"] });
    const action = mock.fn();
    const later = debounce(action, 100);

    later("h");
    t.mock.timers.tick(60);
    later("hy");
    t.mock.timers.tick(60);
    assert.equal(action.mock.callCount(), 0);
    t.mock.timers.tick(40);
    assert.equal(action.mock.callCount(), 1);
    assert.deepEqual(action.mock.calls[0].arguments, ["hy"]);
});

test("debounce: cancel stops the waiting call", (t) => {
    t.mock.timers.enable({ apis: ["setTimeout"] });
    const action = mock.fn();
    const later = debounce(action, 100);
    later();
    later.cancel();
    t.mock.timers.tick(200);
    assert.equal(action.mock.callCount(), 0);
});

test("emitter: tells all listeners, and stops when asked", () => {
    const emitter = new Emitter();
    const heard = [];
    const stop = emitter.on("ready", (dish) => heard.push(`a:${dish}`));
    emitter.on("ready", (dish) => heard.push(`b:${dish}`));

    emitter.emit("ready", "dosa");
    stop();
    emitter.emit("ready", "idli");
    emitter.emit("unknown");
    assert.deepEqual(heard, ["a:dosa", "b:dosa", "b:idli"]);
});

test("emitter: once hears only the first event", () => {
    const emitter = new Emitter();
    const heard = [];
    emitter.once("ready", (dish) => heard.push(dish));
    emitter.on("ready", () => heard.push("always"));
    emitter.emit("ready", 1);
    emitter.emit("ready", 2);
    assert.deepEqual(heard, [1, "always", "always"]);
});

test("promise: then runs later, never at once", async () => {
    const order = [];
    const done = new SmallPromise((resolve) => resolve("value")).then((value) => order.push(value));
    order.push("first");
    await done;
    assert.deepEqual(order, ["first", "value"]);
});

test("promise: passes values along the chain", async () => {
    const result = await new SmallPromise((resolve) => setTimeout(() => resolve(2), 5))
        .then((value) => value * 10)
        .then((value) => new SmallPromise((resolve) => resolve(value + 1)))
        .then();
    assert.equal(result, 21);
});

test("promise: an error skips to catch, and the chain goes on", async () => {
    const skipped = mock.fn();
    const result = await new SmallPromise(() => { throw new Error("broken"); })
        .then(skipped)
        .catch((error) => error.message)
        .then((text) => `${text}, but repaired`);
    assert.equal(result, "broken, but repaired");
    assert.equal(skipped.mock.callCount(), 0);
});

test("promise: decides only once", async () => {
    const result = await new SmallPromise((resolve, reject) => {
        resolve(1);
        resolve(2);
        reject(new Error("too late"));
    });
    assert.equal(result, 1);
});
