const input = document.querySelector("input");

input.addEventListener("keydown", (event) => {
    document.querySelector("#last").textContent = `Last key: ${event.key}`;
});
