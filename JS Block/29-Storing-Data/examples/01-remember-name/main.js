const input = document.querySelector("#name");
input.value = localStorage.getItem("name") ?? "";

input.addEventListener("input", () => {
    localStorage.setItem("name", input.value);
});

document.querySelector("button").addEventListener("click", () => {
    localStorage.removeItem("name");
    input.value = "";
});
