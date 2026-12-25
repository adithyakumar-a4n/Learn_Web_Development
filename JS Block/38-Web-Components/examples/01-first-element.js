class HelloCard extends HTMLElement {
    connectedCallback() {
        this.textContent = `Hello, ${this.getAttribute("name")}!`;
    }
}

customElements.define("hello-card", HelloCard);
