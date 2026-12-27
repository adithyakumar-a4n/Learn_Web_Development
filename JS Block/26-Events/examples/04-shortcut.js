const help = document.querySelector("#help");

document.querySelector("button").addEventListener("click", () => {
    help.hidden = false;
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") help.hidden = true;
});
