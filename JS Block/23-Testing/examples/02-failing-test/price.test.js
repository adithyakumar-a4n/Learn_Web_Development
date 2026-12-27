import assert from "node:assert/strict";
import { priceAfterDiscount } from "./price.js";

try {
    assert.equal(priceAfterDiscount(500, 20), 400);
} catch (error) {
    console.log(error.message);
}
