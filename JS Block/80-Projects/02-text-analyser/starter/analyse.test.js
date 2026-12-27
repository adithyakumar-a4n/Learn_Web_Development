import test from "node:test";
import assert from "node:assert/strict";
import { analyse, countWords, findWords } from "./analyse.js";

test("finds words and ignores punctuation and upper case", () => {
    assert.deepEqual(findWords("Tea, tea! And DOSA?"), ["tea", "tea", "and", "dosa"]);
});

test("keeps apostrophes and accents inside words", () => {
    assert.deepEqual(findWords("It's a café."), ["it's", "a", "café"]);
});

test("counts how often each word appears", () => {
    assert.deepEqual([...countWords(["tea", "dosa", "tea"])], [["tea", 2], ["dosa", 1]]);
});

test("analyses a text", () => {
    const result = analyse("Tea is hot. Is the tea sweet?\nYes!");

    assert.equal(result.words, 8);
    assert.equal(result.uniqueWords, 6);
    assert.equal(result.sentences, 3);
    assert.equal(result.lines, 2);
    assert.equal(result.longestWord, "sweet");
    assert.deepEqual(result.topWords.slice(0, 2), [["is", 2], ["tea", 2]]);
});

test("survives an empty text", () => {
    const result = analyse("  ");

    assert.equal(result.words, 0);
    assert.equal(result.sentences, 0);
    assert.equal(result.lines, 0);
    assert.equal(result.longestWord, "");
    assert.deepEqual(result.topWords, []);
});

test("refuses anything that is not a text", () => {
    assert.throws(() => analyse(42), TypeError);
});
