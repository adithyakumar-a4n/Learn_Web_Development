const heading = document.querySelector("h1");
const button = document.querySelector("button");

button.addEventListener("click", () => {
    heading.textContent = "You ran some JavaScript!";
});
