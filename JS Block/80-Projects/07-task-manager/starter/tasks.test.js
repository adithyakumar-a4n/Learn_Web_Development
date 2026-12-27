import test from "node:test";
import assert from "node:assert/strict";
import { addTask, countOpen, filterTasks, insertTask, removeTask, toggleTask } from "./tasks.js";

const tasks = Object.freeze([
    Object.freeze({ id: "a", text: "Buy rice", done: false }),
    Object.freeze({ id: "b", text: "Call home", done: true })
]);

test("adds a task at the end, without spaces around it", () => {
    const result = addTask(tasks, "  Read ", "c");
    assert.deepEqual(result.at(-1), { id: "c", text: "Read", done: false });
    assert.equal(result.length, 3);
});

test("an empty text adds nothing", () => {
    assert.equal(addTask(tasks, "   ", "c"), tasks);
});

test("changes only one task", () => {
    assert.deepEqual(toggleTask(tasks, "a").map((task) => task.done), [true, true]);
});

test("removes a task and puts it back in its place", () => {
    const rest = removeTask(tasks, "a");
    assert.deepEqual(rest.map((task) => task.id), ["b"]);
    assert.deepEqual(insertTask(rest, tasks[0], 0), tasks);
});

test("filters and counts", () => {
    assert.deepEqual(filterTasks(tasks, "open").map((task) => task.id), ["a"]);
    assert.deepEqual(filterTasks(tasks, "done").map((task) => task.id), ["b"]);
    assert.equal(filterTasks(tasks, "all").length, 2);
    assert.equal(countOpen(tasks), 1);
});
