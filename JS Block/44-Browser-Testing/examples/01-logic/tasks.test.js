import test from "node:test";
import assert from "node:assert/strict";
import { toggle, countOpen } from "./tasks.js";

test("toggle changes only one task", () => {
    const tasks = [{ id: 1, done: false }, { id: 2, done: false }];
    const result = toggle(tasks, 2);

    assert.equal(countOpen(result), 1);
    assert.equal(countOpen(tasks), 2, "the old list stays the same");
});
