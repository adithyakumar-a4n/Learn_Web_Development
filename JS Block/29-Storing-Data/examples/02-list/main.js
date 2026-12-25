const KEY = "shopping-list";
const form = document.querySelector("form");
const items = load();

function load() {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY));
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

function save() {
    localStorage.setItem(KEY, JSON.stringify(items));
}

function show() {
    const rows = items.map((text) => {
        const row = document.createElement("li");
        row.textContent = text;
        return row;
    });
    document.querySelector("ul").replaceChildren(...rows);
}

form.addEventListener("submit", (event) => {
    event.preventDefault();
    items.push(form.elements.product.value);
    form.reset();
    save();
    show();
});

show();
