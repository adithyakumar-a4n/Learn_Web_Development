import test from "node:test";
import assert from "node:assert/strict";
import { createLoanRepository } from "./loan-repository.js";
import { createLoanService } from "./loan-service.js";

function setup() {
    const now = () => new Date("2026-06-01T10:00:00Z");
    return createLoanService({ loans: createLoanRepository(), now });
}

test("a loan lasts 14 days", async () => {
    const loan = await setup().borrow(7, "Adithya");
    assert.equal(loan.due, "2026-06-15");
});

test("a borrowed book cannot be borrowed again", async () => {
    const service = setup();
    await service.borrow(7, "Adithya");
    await assert.rejects(service.borrow(7, "Adithya"), { status: 409 });
});
