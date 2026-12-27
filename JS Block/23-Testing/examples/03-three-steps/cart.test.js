import test from "node:test";
import assert from "node:assert/strict";
import { addItem } from "./cart.js";

test("adds an item without changing the old cart", () => {
    const cart = ["tea"];

    const result = addItem(cart, "cake");

    assert.deepEqual(result, ["tea", "cake"]);
    assert.deepEqual(cart, ["tea"]);
});
