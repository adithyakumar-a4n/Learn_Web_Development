const status = document.querySelector("#status");

try {
    const response = await fetch("films.json");
    if (!response.ok) throw new Error(`Status ${response.status}`);
    const films = await response.json();

    status.textContent = films.length === 0 ? "No films yet" : `${films.length} films`;

    for (const film of films) {
        const row = document.createElement("li");
        row.textContent = film.title;
        document.querySelector("ul").append(row);
    }
} catch (error) {
    console.error(error);
    status.textContent = "The films could not be loaded.";
}
