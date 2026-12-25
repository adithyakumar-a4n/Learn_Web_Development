const channel = new BroadcastChannel("cups");
const output = document.querySelector("output");

document.querySelector("button").addEventListener("click", () => {
    const cups = Number(output.textContent) + 1;
    output.textContent = cups;
    channel.postMessage(cups);
});

channel.addEventListener("message", (event) => {
    output.textContent = event.data;
});
