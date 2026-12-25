function load(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
}

const box = document.querySelector("input");
box.checked = load("dark", false);
document.body.classList.toggle("dark", box.checked);

box.addEventListener("change", () => {
    localStorage.setItem("dark", JSON.stringify(box.checked));
    document.body.classList.toggle("dark", box.checked);
});
