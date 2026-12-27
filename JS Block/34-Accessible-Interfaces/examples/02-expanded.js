const toggle = document.querySelector("#toggle");
const menu = document.querySelector("#menu");

function setOpen(open) {
    toggle.setAttribute("aria-expanded", open);
    menu.hidden = !open;
}

toggle.addEventListener("click", () => setOpen(menu.hidden));

document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || menu.hidden) return;
    setOpen(false);
    toggle.focus();
});
