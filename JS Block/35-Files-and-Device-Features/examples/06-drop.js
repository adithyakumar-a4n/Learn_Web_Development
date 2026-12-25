const drop = document.querySelector("#drop");

drop.addEventListener("dragover", (event) => {
    event.preventDefault();
    drop.classList.add("over");
});

drop.addEventListener("dragleave", () => drop.classList.remove("over"));

drop.addEventListener("drop", (event) => {
    event.preventDefault();
    drop.classList.remove("over");
    const names = [...event.dataTransfer.files].map((file) => file.name);
    drop.textContent = names.join(", ") || "That was not a file";
});
