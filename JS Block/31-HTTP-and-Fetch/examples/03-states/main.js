const status = document.querySelector("#status");

async function getJSON(url) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`The server answered ${response.status}`);
    return response.json();
}

async function show(url) {
    status.textContent = "Loading…";

    try {
        const dishes = await getJSON(url);
        status.textContent = dishes.join(", ");
    } catch (error) {
        console.error(error);
        status.textContent = "The menu could not be loaded. Please try again.";
    }
}

document.addEventListener("click", (event) => {
    const file = event.target.dataset.file;
    if (file) show(file);
});
