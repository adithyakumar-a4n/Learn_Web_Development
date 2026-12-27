import test from "node:test";
import assert from "node:assert/strict";
import { averageRating, borrow, cheapestFirst, findBook, loadBooks, overdue, search } from "./library.js";

const books = () => [
    { id: 1, title: "Monsoon", price: 300, ratings: [5, 4], copies: 1, tags: ["rain"] },
    { id: 2, title: "Night Train", price: 90, ratings: [], copies: 0, tags: ["travel", "rain"] },
    { id: 3, title: "Blue Hour", price: 1200, ratings: [3], copies: 2, tags: [] }
];

test("finds a book by its id, also when the id is a text", () => {
    assert.equal(findBook(books(), 2).title, "Night Train");
    assert.equal(findBook(books(), "3").title, "Blue Hour");
    assert.equal(findBook(books(), 9), undefined);
});

test("sorts by price without changing the original list", () => {
    const list = books();
    assert.deepEqual(cheapestFirst(list).map((book) => book.price), [90, 300, 1200]);
    assert.equal(list[0].price, 300);
});

test("calculates the average rating", () => {
    assert.equal(averageRating(books()[0]), 4.5);
    assert.equal(averageRating(books()[1]), null);
});

test("borrowing returns a new book and leaves the old one alone", () => {
    const [book] = books();
    assert.equal(borrow(book).copies, 0);
    assert.equal(book.copies, 1);
});

test("a book without copies cannot be borrowed", () => {
    assert.throws(() => borrow(books()[1]), /no copies/i);
});

test("searches in the title without regard to upper case", () => {
    assert.deepEqual(search(books(), "HOUR").map((book) => book.id), [3]);
    assert.equal(search(books(), "").length, 3);
});

test("a loan is overdue after 14 days, not on day 14", () => {
    const start = new Date(2026, 0, 20);
    assert.equal(overdue(start, new Date(2026, 1, 3)), false);
    assert.equal(overdue(start, new Date(2026, 1, 4)), true);
    assert.equal(start.getDate(), 20, "the start date must not change");
});

test("loads all books and keeps their order", async () => {
    const load = async (id) => {
        await new Promise((resolve) => setTimeout(resolve, 20 / id));
        return { id };
    };
    assert.deepEqual(await loadBooks([1, 2, 3], load), [{ id: 1 }, { id: 2 }, { id: 3 }]);
});
