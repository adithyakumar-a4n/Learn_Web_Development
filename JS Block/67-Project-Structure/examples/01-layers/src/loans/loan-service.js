import { HttpError } from "../errors.js";

const LOAN_DAYS = 14;

export function createLoanService({ loans, now = () => new Date() }) {
    return {
        async borrow(bookId, member) {
            if (await loans.findOpen(bookId)) {
                throw new HttpError(409, "This book is already borrowed");
            }
            const due = now();
            due.setUTCDate(due.getUTCDate() + LOAN_DAYS);
            return loans.save({ bookId, member, due: due.toISOString().slice(0, 10) });
        }
    };
}
