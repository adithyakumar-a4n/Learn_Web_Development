const template = document.createElement("template");

template.innerHTML = `
    <style>
        :host { display: block; padding: 10px; background: gold; }
        p { margin: 0; color: black; font-weight: bold; }
    </style>
    <p><slot name="title"></slot></p>
    <slot></slot>
`;

class InfoBox extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" }).append(template.content.cloneNode(true));
    }
}

customElements.define("info-box", InfoBox);
