const show = document.querySelector("#show");

show.addEventListener("click", () => {
    const visible = show.getAttribute("aria-pressed") !== "true";
    show.setAttribute("aria-pressed", visible);
    document.querySelector("input").type = visible ? "text" : "password";
});

const list = document.querySelector("ul");

list.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const row = button.closest("li");
    const next = row.nextElementSibling ?? row.previousElementSibling;
    row.remove();
    (next?.querySelector("button") ?? document.querySelector("h2")).focus();
    document.querySelector("[role=status]").textContent = "The dish was removed.";
});
