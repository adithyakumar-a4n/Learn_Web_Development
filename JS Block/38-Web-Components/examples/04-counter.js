class CupCounter extends HTMLElement {
    #cups = 0;

    connectedCallback() {
        const button = document.createElement("button");
        button.textContent = "Add a cup";
        button.addEventListener("click", () => {
            this.#cups++;
            this.dispatchEvent(new CustomEvent("change", { detail: this.#cups }));
        });
        this.replaceChildren(button);
    }
}

customElements.define("cup-counter", CupCounter);

document.querySelector("cup-counter").addEventListener("change", (event) => {
    document.querySelector("#total").textContent = `${event.detail} cups`;
});
