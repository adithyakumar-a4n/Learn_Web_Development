export function createLoanRepository() {
    const loans = new Map();

    return {
        async findOpen(bookId) {
            return loans.get(bookId);
        },
        async save(loan) {
            loans.set(loan.bookId, loan);
            return loan;
        }
    };
}
