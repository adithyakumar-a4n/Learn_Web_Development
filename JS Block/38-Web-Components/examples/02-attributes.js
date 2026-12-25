class StarRating extends HTMLElement {
    static observedAttributes = ["value"];

    attributeChangedCallback() {
        const value = Number(this.getAttribute("value"));
        this.textContent = "★".repeat(value) + "☆".repeat(5 - value);
        this.setAttribute("aria-label", `${value} of 5 stars`);
        this.setAttribute("role", "img");
    }
}

customElements.define("star-rating", StarRating);

document.querySelector("button").addEventListener("click", () => {
    document.querySelector("star-rating").setAttribute("value", 5);
});
