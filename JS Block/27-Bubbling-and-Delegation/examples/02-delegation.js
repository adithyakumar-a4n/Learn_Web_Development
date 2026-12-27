const order = document.querySelector("#order");

order.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    button.closest("li").remove();
});

document.querySelector("#add").addEventListener("click", () => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.textContent = "Remove";
    item.append("Vada ", button);
    order.append(item);
});
