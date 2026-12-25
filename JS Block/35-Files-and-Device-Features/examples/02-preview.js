const input = document.querySelector("input");
const image = document.createElement("img");
image.width = 150;

input.addEventListener("change", () => {
    const [file] = input.files;
    if (!file?.type.startsWith("image/")) return;
    URL.revokeObjectURL(image.src);
    image.src = URL.createObjectURL(file);
    image.alt = file.name;
    document.querySelector("#preview").replaceChildren(image);
});
