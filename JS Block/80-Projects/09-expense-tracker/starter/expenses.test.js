import test from "node:test";
import assert from "node:assert/strict";
import { inMonth, parseAmount, sumByCategory, toCSV, total } from "./expenses.js";

const expenses = [
    { id: "1", title: "Rice", amount: 12050, category: "food", date: "2026-06-03" },
    { id: "2", title: "Bus", amount: 4000, category: "travel", date: "2026-06-01" },
    { id: "3", title: "Mangoes", amount: 30000, category: "food", date: "2026-05-30" }
];

test("reads amounts as whole paise", () => {
    assert.equal(parseAmount("120.50"), 12050);
    assert.equal(parseAmount("1,200"), 120000);
    assert.equal(parseAmount("0.29"), 29);
    assert.equal(parseAmount(" 40 "), 4000);
});

test("refuses anything that is not a positive amount", () => {
    for (const text of ["", "abc", "-5", "0", "1.234", "1e3", "12.3.4"]) {
        assert.equal(parseAmount(text), null, text);
    }
});

test("selects one month, newest first", () => {
    assert.deepEqual(inMonth(expenses, "2026-06").map((expense) => expense.id), ["1", "2"]);
    assert.deepEqual(inMonth(expenses, "2025-06"), []);
});

test("adds up, in total and by category", () => {
    assert.equal(total(expenses), 46050);
    assert.deepEqual(sumByCategory(expenses), [["food", 42050], ["travel", 4000]]);
});

test("writes CSV and protects special characters", () => {
    const csv = toCSV([{ ...expenses[0], title: 'Rice, "best"' }]);
    assert.equal(csv, 'Date,Title,Category,Amount\r\n2026-06-03,"Rice, ""best""",food,120.50');
});

test("a title cannot become a formula in a spreadsheet", () => {
    const csv = toCSV([{ ...expenses[0], title: "=1+1" }]);
    assert.match(csv, /'=1\+1/);
});
