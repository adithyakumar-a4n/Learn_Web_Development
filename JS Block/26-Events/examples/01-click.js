const button = document.querySelector("button");
const output = document.querySelector("output");
let cups = 0;

button.addEventListener("click", () => {
    cups++;
    output.textContent = cups;
});
