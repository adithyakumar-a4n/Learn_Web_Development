const state = {
    filter: "all",
    dishes: [
        { name: "Paneer tikka", veg: true },
        { name: "Chicken 65", veg: false },
        { name: "Dal", veg: true }
    ]
};

function render() {
    const visible = state.dishes.filter((dish) => state.filter === "all" || dish.veg);

    document.querySelector("ul").replaceChildren(...visible.map((dish) => {
        const row = document.createElement("li");
        row.textContent = dish.name;
        return row;
    }));

    for (const button of document.querySelectorAll("[data-filter]")) {
        button.setAttribute("aria-pressed", button.dataset.filter === state.filter);
    }
}

document.querySelector("#filters").addEventListener("click", (event) => {
    const button = event.target.closest("[data-filter]");
    if (!button) return;
    state.filter = button.dataset.filter;
    render();
});

render();
