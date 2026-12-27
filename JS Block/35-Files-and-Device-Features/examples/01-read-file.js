const input = document.querySelector("input");

input.addEventListener("change", async () => {
    const [file] = input.files;
    if (!file) return;
    console.log(file.name, file.size, file.type);
    document.querySelector("pre").textContent = await file.text();
});
