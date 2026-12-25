const response = await fetch("menu.json");
const dishes = await response.json();

const rows = dishes.map((dish) => {
    const row = document.createElement("li");
    row.textContent = `${dish.name}: ₹${dish.price}`;
    return row;
});

document.querySelector("ul").replaceChildren(...rows);
