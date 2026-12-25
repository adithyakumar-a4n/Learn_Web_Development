const dishes = [
    { name: "Idli", price: 40 },
    { name: "Dosa", price: 60 },
    { name: "Vada", price: 45 }
];

const items = dishes.map((dish) => {
    const item = document.createElement("li");
    item.textContent = `${dish.name}: ₹${dish.price}`;
    return item;
});

document.querySelector("#menu").replaceChildren(...items);
