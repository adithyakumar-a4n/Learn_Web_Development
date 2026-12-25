document.querySelector("#toggle").addEventListener("click", () => {
    const text = document.querySelector("#text");
    text.hidden = !text.hidden;
});

document.querySelector("#name").addEventListener("input", (event) => {
    document.querySelector("#length").textContent = `${event.target.value.length} characters`;
});

let count = 0;

document.addEventListener("keydown", (event) => {
    if (event.key === "ArrowUp") count++;
    if (event.key === "ArrowDown") count--;
    document.querySelector("#count").textContent = count;
});
