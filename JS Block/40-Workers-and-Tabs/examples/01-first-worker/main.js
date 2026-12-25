const worker = new Worker("worker.js", { type: "module" });
const status = document.querySelector("#status");

document.querySelector("button").addEventListener("click", () => {
    status.textContent = "Working…";
    worker.postMessage(2_000_000);
});

worker.addEventListener("message", (event) => {
    status.textContent = `Found ${event.data} primes`;
});

worker.addEventListener("error", () => {
    status.textContent = "The calculation failed.";
});
