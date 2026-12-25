const films = ["Blue Hour", "Night Train", "Monsoon", "Blue Sky"];
const input = document.querySelector("input");

function render() {
    const query = new URLSearchParams(location.search).get("q") ?? "";
    if (input.value !== query) input.value = query;

    const found = films.filter((film) => film.toLowerCase().includes(query.toLowerCase()));

    document.querySelector("ul").replaceChildren(...found.map((film) => {
        const row = document.createElement("li");
        row.textContent = film;
        return row;
    }));
}

input.addEventListener("input", () => {
    const url = new URL(location.href);
    if (input.value) url.searchParams.set("q", input.value);
    else url.searchParams.delete("q");
    history.replaceState(null, "", url);
    render();
});

render();
