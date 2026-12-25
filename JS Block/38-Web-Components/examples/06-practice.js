const format = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

class PriceTag extends HTMLElement {
    static observedAttributes = ["amount"];

    attributeChangedCallback() {
        this.textContent = format.format(this.getAttribute("amount"));
    }
}

customElements.define("price-tag", PriceTag);
