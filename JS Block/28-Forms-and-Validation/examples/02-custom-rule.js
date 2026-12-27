const form = document.querySelector("form");
const { password, repeat } = form.elements;

form.addEventListener("input", () => {
    const same = password.value === repeat.value;
    repeat.setCustomValidity(same ? "" : "The passwords are different.");
});

form.addEventListener("submit", (event) => {
    event.preventDefault();
    document.querySelector("#message").textContent = "Saved";
});
