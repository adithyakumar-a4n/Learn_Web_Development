const status = document.querySelector("[role=status]");

document.querySelector("button").addEventListener("click", async () => {
    try {
        await navigator.clipboard.writeText(document.querySelector("code").textContent);
        status.textContent = "Copied";
    } catch {
        status.textContent = "Copying is not possible here. Select the text yourself.";
    }
});
