function show(drinks) {
    const box = document.querySelector("#drinks");

    if (drinks.length === 0) {
        box.textContent = "No dishes today";
        return;
    }

    const list = document.createElement("ul");

    for (const drink of drinks) {
        const item = document.createElement("li");
        item.textContent = drink;
        list.append(item);
    }

    const first = document.createElement("li");
    first.textContent = "Water";
    list.prepend(first);
    box.replaceChildren(list);
}

show(["Tea", "Coffee", "Lassi"]);
