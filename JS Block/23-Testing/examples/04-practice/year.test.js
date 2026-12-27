import test from "node:test";
import assert from "node:assert/strict";
import { isLeapYear, checkPrice } from "./year.js";

for (const [year, expected] of [[2024, true], [2025, false], [1900, false], [2000, true]]) {
    test(`${year} is ${expected ? "" : "not "}a leap year`, () => {
        assert.equal(isLeapYear(year), expected);
    });
}

test("refuses a negative price", () => {
    assert.throws(() => checkPrice(-1), RangeError);
});
