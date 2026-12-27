import test from "node:test";
import assert from "node:assert/strict";
import { loadUser } from "./load.js";

test("returns the name", async () => {
    const getData = async () => ({ name: "Adithya" });
    assert.equal(await loadUser(1, getData), "Adithya");
});

test("fails for an unknown user", async () => {
    await assert.rejects(loadUser(2, async () => undefined), /Not found/);
});
