import { mock, test } from "node:test";
import assert from "node:assert/strict";
import { signUp } from "./signup.js";

test("sends exactly one welcome email", async () => {
    const mailer = { send: mock.fn(async () => {}) };
    const users = new Set();

    await signUp({ email: "a@example.com", users, mailer });
    await signUp({ email: "a@example.com", users, mailer });

    assert.equal(mailer.send.mock.callCount(), 1);
    assert.equal(mailer.send.mock.calls[0].arguments[0].to, "a@example.com");
});
