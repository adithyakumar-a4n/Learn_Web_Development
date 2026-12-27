const counter = document.querySelector("#counter");
const output = counter.querySelector("output");
let amount = 1;

counter.addEventListener("click", (event) => {
    const button = event.target.closest("[data-step]");
    if (!button) return;
    amount = Math.max(0, amount + Number(button.dataset.step));
    output.textContent = amount;
});
