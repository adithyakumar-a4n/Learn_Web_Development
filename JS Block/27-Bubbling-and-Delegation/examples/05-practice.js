document.querySelector("#tasks").addEventListener("click", (event) => {
    event.target.closest("button")?.classList.toggle("done");
});

const menu = document.querySelector("#menu");

document.addEventListener("click", (event) => {
    if (!menu.contains(event.target)) menu.open = false;
});
