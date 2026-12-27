import { inMonth, parseAmount, sumByCategory, toCSV, total } from "./expenses.js";

const KEY = "expenses";
const form = document.querySelector("form");
const month = document.querySelector("#month");
const status = document.querySelector("#status");
const tableBody = document.querySelector("tbody");
const categories = new Map([...form.elements.category.options].map((option) => [option.value, option.text]));

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const dayFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
const formatAmount = (paise) => rupees.format(paise / 100);

function getToday() {
    const now = new Date();
    const pad = (number) => String(number).padStart(2, "0");
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function load() {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY));
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

let expenses = load();

function createBar([category, amount], largest) {
    const row = document.createElement("li");
    const name = document.createElement("span");
    const bar = document.createElement("span");
    const value = document.createElement("span");

    name.textContent = categories.get(category) ?? category;
    bar.className = "bar";
    bar.style.width = `${amount / largest * 100}%`;
    value.className = "amount";
    value.textContent = formatAmount(amount);
    row.append(name, bar, value);
    return row;
}

function createRow(expense) {
    const row = document.createElement("tr");
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.id = expense.id;
    button.textContent = "Remove";
    button.setAttribute("aria-label", `Remove ${expense.title}`);

    for (const content of [dayFormat.format(new Date(expense.date)), expense.title, formatAmount(expense.amount), button]) {
        const cell = document.createElement("td");
        cell.append(content);
        row.append(cell);
    }
    return row;
}

function render() {
    const visible = inMonth(expenses, month.value);
    const sums = sumByCategory(visible);

    document.querySelector("#total").textContent = formatAmount(total(visible));
    document.querySelector("#chart").replaceChildren(...sums.map((sum) => createBar(sum, sums[0][1])));
    tableBody.replaceChildren(...visible.map(createRow));
    document.querySelector("#export").disabled = visible.length === 0;
}

function update(newExpenses, message) {
    expenses = newExpenses;
    try {
        localStorage.setItem(KEY, JSON.stringify(expenses));
        status.textContent = message;
    } catch {
        status.textContent = "Your browser does not allow saving. The list stays until you close the page.";
    }
    render();
}

form.elements.amount.addEventListener("input", ({ target }) => {
    const wrong = target.value !== "" && parseAmount(target.value) === null;
    target.setCustomValidity(wrong ? "Please enter an amount such as 120 or 120.50." : "");
});

form.addEventListener("submit", (event) => {
    event.preventDefault();
    const { title, amount, category, date } = Object.fromEntries(new FormData(form));

    month.value = date.slice(0, 7);
    update([...expenses, {
        id: crypto.randomUUID(),
        title: title.trim(),
        amount: parseAmount(amount),
        category,
        date
    }], "The expense was added.");

    form.elements.title.value = "";
    form.elements.amount.value = "";
    form.elements.title.focus();
});

tableBody.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    update(expenses.filter((expense) => expense.id !== button.dataset.id), "The expense was removed.");
    document.querySelector("h1").focus();
});

month.addEventListener("change", render);

document.querySelector("#export").addEventListener("click", () => {
    // The first character tells spreadsheet programs that the file is UTF-8.
    const file = new Blob(["\uFEFF", toCSV(inMonth(expenses, month.value))], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = `expenses-${month.value}.csv`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});

form.elements.date.value = getToday();
month.value = getToday().slice(0, 7);
render();
