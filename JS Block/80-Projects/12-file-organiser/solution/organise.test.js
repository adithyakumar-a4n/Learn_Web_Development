import { afterEach, beforeEach, test } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { organise, undo } from "./organise.js";

let folder;

beforeEach(async () => {
    folder = await mkdtemp(path.join(os.tmpdir(), "organiser-"));
    await writeFile(path.join(folder, "fort.JPG"), "photo");
    await writeFile(path.join(folder, "notes.txt"), "new notes");
    await writeFile(path.join(folder, "strange.xyz"), "?");
    await writeFile(path.join(folder, ".hidden"), "stay");
});

afterEach(() => rm(folder, { recursive: true }));

const read = (...parts) => readFile(path.join(folder, ...parts), "utf8");

test("a dry run changes nothing", async () => {
    const before = await readdir(folder);
    const moves = await organise(folder, { dryRun: true });
    assert.equal(moves.length, 3);
    assert.deepEqual(await readdir(folder), before);
});

test("moves files into folders by their kind", async () => {
    await organise(folder);
    assert.equal(await read("Pictures", "fort.JPG"), "photo");
    assert.equal(await read("Documents", "notes.txt"), "new notes");
    assert.equal(await read("Other", "strange.xyz"), "?");
    assert.equal(await read(".hidden"), "stay");
});

test("never overwrites a file", async () => {
    await mkdir(path.join(folder, "Documents"));
    await writeFile(path.join(folder, "Documents", "notes.txt"), "old notes");
    await organise(folder);
    assert.equal(await read("Documents", "notes.txt"), "old notes");
    assert.equal(await read("Documents", "notes (1).txt"), "new notes");
});

test("a second run has nothing to do", async () => {
    await organise(folder);
    assert.deepEqual(await organise(folder), []);
});

test("undo brings every file back", async () => {
    await organise(folder);
    assert.equal(await undo(folder), 3);
    assert.equal(await read("fort.JPG"), "photo");
    assert.equal(await read("notes.txt"), "new notes");
    assert.deepEqual((await readdir(folder)).sort(), [".hidden", "fort.JPG", "notes.txt", "strange.xyz"]);
});

test("undo without an earlier run reports a clear error", async () => {
    await assert.rejects(undo(folder), /nothing to undo/i);
});
