const worker = new Worker("worker.js");

worker.addEventListener("message", (event) => {
    document.querySelector("#status").textContent = event.data.toLocaleString("en-IN");
    worker.terminate();
});

worker.postMessage(100_000_000);
