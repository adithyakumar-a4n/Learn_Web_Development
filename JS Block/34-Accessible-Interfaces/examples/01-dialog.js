const dialog = document.querySelector("dialog");

document.querySelector("#open").addEventListener("click", () => {
    dialog.returnValue = "";
    dialog.showModal();
});

dialog.addEventListener("close", () => {
    document.querySelector("#result").textContent =
        dialog.returnValue === "delete" ? "The list was deleted." : "Nothing was deleted.";
});
