import test from "node:test";
import assert from "node:assert/strict";
import { priceAfterDiscount } from "./price.js";

test("takes 20 percent off", () => {
    assert.equal(priceAfterDiscount(500, 20), 400);
});

test("changes nothing for 0 percent", () => {
    assert.equal(priceAfterDiscount(500, 0), 500);
});
