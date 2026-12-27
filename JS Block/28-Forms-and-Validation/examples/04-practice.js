const form = document.querySelector("form");
const { dish, amount } = form.elements;

form.addEventListener("input", () => {
    const tooMany = dish.value === "Biryani" && amount.valueAsNumber > 5;
    amount.setCustomValidity(tooMany ? "We have only 5 portions of biryani." : "");
});

form.addEventListener("submit", (event) => {
    event.preventDefault();
    document.querySelector("#order").textContent = `${amount.value} × ${dish.value}`;
});
