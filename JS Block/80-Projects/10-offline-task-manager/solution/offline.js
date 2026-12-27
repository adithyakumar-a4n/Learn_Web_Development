export async function startOffline() {
    const offline = document.querySelector("#offline");
    const showConnection = () => { offline.hidden = navigator.onLine; };
    addEventListener("online", showConnection);
    addEventListener("offline", showConnection);
    showConnection();

    if (!("serviceWorker" in navigator)) return;

    try {
        const registration = await navigator.serviceWorker.register("sw.js");
        offerUpdate(registration);
    } catch (error) {
        console.error(error); // the page works without it, only not offline
    }
}

function offerUpdate(registration) {
    const box = document.querySelector("#new-version");
    let reloading = false;

    function showIfWaiting() {
        // Without a controller this is the first visit, not an update.
        if (registration.waiting && navigator.serviceWorker.controller) box.hidden = false;
    }

    box.querySelector("button").addEventListener("click", () => {
        registration.waiting?.postMessage("use-new-version");
        navigator.serviceWorker.addEventListener("controllerchange", () => {
            if (reloading) return;
            reloading = true;
            location.reload();
        });
    });

    registration.addEventListener("updatefound", () => {
        registration.installing?.addEventListener("statechange", showIfWaiting);
    });
    showIfWaiting();
}
