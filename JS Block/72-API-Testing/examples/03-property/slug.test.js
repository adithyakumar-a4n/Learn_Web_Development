import test from "node:test";
import assert from "node:assert/strict";
import { toSlug } from "./slug.js";

const CHARACTERS = "ab Z9-_/.é₹";

function randomText() {
    const length = Math.floor(Math.random() * 12);
    return Array.from({ length }, () => CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)]).join("");
}

test("a slug contains only allowed characters, and stays the same", () => {
    for (let i = 0; i < 2000; i++) {
        const text = randomText();
        const slug = toSlug(text);
        assert.match(slug, /^([a-z0-9]+(-[a-z0-9]+)*)?$/, `failed for "${text}"`);
        assert.equal(toSlug(slug), slug);
    }
});
