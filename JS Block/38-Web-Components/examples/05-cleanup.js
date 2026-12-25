class LiveClock extends HTMLElement {
    #timer;

    connectedCallback() {
        const show = () => { this.textContent = new Date().toLocaleTimeString("en-IN"); };
        show();
        this.#timer = setInterval(show, 1000);
    }

    disconnectedCallback() {
        clearInterval(this.#timer);
        console.log("Stopped");
    }
}

customElements.define("live-clock", LiveClock);

document.querySelector("button").addEventListener("click", () => {
    document.querySelector("live-clock")?.remove();
});
