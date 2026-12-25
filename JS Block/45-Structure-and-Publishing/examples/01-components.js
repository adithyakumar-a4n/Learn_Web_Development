function createStepper({ label, value = 1, onChange }) {
    const element = document.createElement("p");
    const less = document.createElement("button");
    const output = document.createElement("output");
    const more = document.createElement("button");

    less.textContent = "−";
    less.setAttribute("aria-label", `Less ${label}`);
    more.textContent = "+";
    more.setAttribute("aria-label", `More ${label}`);
    output.textContent = value;

    function change(step) {
        value = Math.max(0, value + step);
        output.textContent = value;
        onChange(value);
    }

    less.addEventListener("click", () => change(-1));
    more.addEventListener("click", () => change(1));
    element.append(`${label} `, less, " ", output, " ", more);
    return element;
}

document.querySelector("main").append(
    createStepper({ label: "Tea", onChange: (value) => console.log("Tea:", value) }),
    createStepper({ label: "Coffee", value: 2, onChange: (value) => console.log("Coffee:", value) })
);
