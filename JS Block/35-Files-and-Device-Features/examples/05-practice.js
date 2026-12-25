const input = document.querySelector("input");
const status = document.querySelector("[role=status]");

input.addEventListener("change", async () => {
    const [file] = input.files;
    if (!file) return;
    const size = (file.size / 1024).toFixed(1);

    try {
        const data = JSON.parse(await file.text());
        status.textContent = `${Object.keys(data).length} entries, ${size} KB`;
    } catch {
        status.textContent = `${file.name} is not a valid JSON file.`;
    }
});
