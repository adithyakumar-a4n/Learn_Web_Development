const status = document.querySelector("#status");

if ("serviceWorker" in navigator) {
    await navigator.serviceWorker.register("sw.js");
    await navigator.serviceWorker.ready;
    status.textContent = "Ready. Stop the server and reload the page.";
} else {
    status.textContent = "This browser cannot keep the page.";
}
