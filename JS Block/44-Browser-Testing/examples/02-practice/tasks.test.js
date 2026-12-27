import test from "node:test";
import assert from "node:assert/strict";
import { countOpen } from "./tasks.js";

test("an empty list has no open tasks", () => {
    assert.equal(countOpen([]), 0);
});

test("done tasks do not count", () => {
    assert.equal(countOpen([{ done: true }, { done: true }]), 0);
});
