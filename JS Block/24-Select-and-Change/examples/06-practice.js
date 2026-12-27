document.querySelector("h1").textContent = "Next buses";

for (const item of document.querySelectorAll("li")) {
    const minutes = Number(item.dataset.minutes);
    item.textContent += `: ${minutes} min`;
    item.classList.toggle("soon", minutes < 10);
}
