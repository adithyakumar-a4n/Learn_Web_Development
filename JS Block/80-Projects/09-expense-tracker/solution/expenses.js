export function parseAmount(text) {
    const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(text.trim().replaceAll(",", ""));
    if (!match) return null;
    const [, rupees, paise = ""] = match;
    const amount = Number(rupees) * 100 + Number(paise.padEnd(2, "0"));
    return amount > 0 && Number.isSafeInteger(amount) ? amount : null;
}

export function inMonth(expenses, month) {
    return expenses
        .filter((expense) => expense.date.startsWith(`${month}-`))
        .toSorted((a, b) => b.date.localeCompare(a.date));
}

export const total = (expenses) => expenses.reduce((sum, expense) => sum + expense.amount, 0);

export function sumByCategory(expenses) {
    const sums = new Map();
    for (const { category, amount } of expenses) {
        sums.set(category, (sums.get(category) ?? 0) + amount);
    }
    return [...sums].sort(([, a], [, b]) => b - a);
}

function toCell(value) {
    let text = String(value);
    if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`; // no formulas
    return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export function toCSV(expenses) {
    const rows = expenses.map(({ date, title, category, amount }) =>
        [date, title, category, (amount / 100).toFixed(2)]);
    return [["Date", "Title", "Category", "Amount"], ...rows]
        .map((row) => row.map(toCell).join(","))
        .join("\r\n");
}
