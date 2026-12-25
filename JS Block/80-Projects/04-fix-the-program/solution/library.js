// An id from a form or an address is a text, so convert it first.
export function findBook(books, id) {
    return books.find((book) => book.id === Number(id));
}

// toSorted leaves the original alone. The comparison must return a number.
export function cheapestFirst(books) {
    return books.toSorted((a, b) => a.price - b.price);
}

// The sum needs a start value, and an empty list has no average.
export function averageRating(book) {
    if (book.ratings.length === 0) return null;
    let sum = 0;
    for (const rating of book.ratings) {
        sum += rating;
    }
    return sum / book.ratings.length;
}

// "changed = book" was the same object, and "= 0" assigned instead of comparing.
export function borrow(book) {
    if (book.copies === 0) {
        throw new Error("There are no copies left");
    }
    return { ...book, copies: book.copies - 1 };
}

// An arrow function with braces needs return. Both sides must be lower case.
export function search(books, text) {
    const wanted = text.toLowerCase();
    return books.filter((book) => book.title.toLowerCase().includes(wanted));
}

// Dates are objects: copy before changing. Day 14 itself is still in time.
export function overdue(start, today) {
    const due = new Date(start);
    due.setDate(due.getDate() + 14);
    return today > due;
}

// forEach does not wait. Promise.all waits, and it keeps the order.
export function loadBooks(ids, load) {
    return Promise.all(ids.map((id) => load(id)));
}
