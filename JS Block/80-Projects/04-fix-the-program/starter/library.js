// This program contains at least one mistake in every function.
// Run "node --test", read the first failure, find the reason and repair it.

export function findBook(books, id) {
    return books.find((book) => book.id === id);
}

export function cheapestFirst(books) {
    return books.sort((a, b) => a.price > b.price);
}

export function averageRating(book) {
    let sum;
    for (const rating of book.ratings) {
        sum += rating;
    }
    return sum / book.ratings.length;
}

export function borrow(book) {
    const changed = book;
    if (changed.copies = 0) {
        throw new Error("There are no copies left");
    }
    changed.copies--;
    return changed;
}

export function search(books, text) {
    return books.filter((book) => {
        book.title.toLowerCase().includes(text);
    });
}

export function overdue(start, today) {
    const due = start;
    due.setDate(due.getDate() + 14);
    return today >= due;
}

export async function loadBooks(ids, load) {
    const books = [];
    ids.forEach(async (id) => {
        books.push(await load(id));
    });
    return books;
}
