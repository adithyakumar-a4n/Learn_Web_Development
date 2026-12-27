function createPanel() {
    const controller = new AbortController();
    const element = document.createElement("p");
    element.textContent = "Press a key";

    document.addEventListener("keydown", (event) => {
        element.textContent = `You pressed ${event.key}`;
    }, { signal: controller.signal });

    return {
        element,
        destroy() {
            controller.abort();
            element.remove();
        }
    };
}

let panel;

document.querySelector("#open").addEventListener("click", () => {
    panel?.destroy();
    panel = createPanel();
    document.querySelector("#place").append(panel.element);
});

document.querySelector("#close").addEventListener("click", () => {
    panel?.destroy();
    panel = null;
});
