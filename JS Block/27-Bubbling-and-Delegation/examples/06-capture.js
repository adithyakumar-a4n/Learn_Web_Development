const box = document.querySelector("div");
const button = document.querySelector("button");

box.addEventListener("click", () => console.log("div, on the way in"), { capture: true });
button.addEventListener("click", () => console.log("button"));
box.addEventListener("click", () => console.log("div, on the way out"));
