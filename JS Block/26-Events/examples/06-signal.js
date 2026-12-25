const controller = new AbortController();
const { signal } = controller;

document.querySelector("#work").addEventListener("click", () => console.log("Working"), { signal });
document.addEventListener("keydown", (event) => console.log(event.key), { signal });
document.querySelector("#stop").addEventListener("click", () => controller.abort());
