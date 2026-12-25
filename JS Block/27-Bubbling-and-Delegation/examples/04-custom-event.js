const cart = document.querySelector("#cart");
let total = 0;

cart.querySelector("button").addEventListener("click", () => {
    total += 20;
    cart.dispatchEvent(new CustomEvent("cart-change", { detail: { total } }));
});

cart.addEventListener("cart-change", (event) => {
    document.querySelector("#total").textContent = `₹${event.detail.total}`;
});
