const form = document.querySelector("form");

form.addEventListener("submit", (event) => {
    event.preventDefault();
    document.querySelector("#message").textContent = `Ordered: ${form.elements.dish.value}`;
});
