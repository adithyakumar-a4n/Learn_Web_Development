const display = document.querySelector("#display");
const keys = document.querySelector("#keys");
const MAX_DIGITS = 12;

const start = { text: "0", first: null, operator: null, fresh: true };
let state = { ...start };

function render() {
    display.textContent = state.text;
}

function calculate(first, operator, second) {
    if (operator === "+") return first + second;
    if (operator === "-") return first - second;
    if (operator === "*") return first * second;
    return first / second;
}

// Rounding to 12 digits hides results such as 0.30000000000000004.
function toText(number) {
    return Number.isFinite(number) ? String(Number(number.toPrecision(MAX_DIGITS))) : "Error";
}

function enterDigit(digit) {
    if (state.fresh) state = { ...state, text: digit === "." ? "0" : "", fresh: false };
    if (digit === "." && state.text.includes(".")) return;
    if (state.text.length >= MAX_DIGITS) return;
    state.text = state.text === "0" && digit !== "." ? digit : state.text + digit;
}

function showResult() {
    if (state.operator === null || state.first === null) return;
    const result = calculate(state.first, state.operator, Number(state.text));
    state = { ...start, text: toText(result) };
}

function chooseOperator(operator) {
    if (state.text === "Error") return;
    if (!state.fresh) showResult();
    if (state.text === "Error") return;
    state = { ...state, first: Number(state.text), operator, fresh: true };
}

function removeDigit() {
    if (state.fresh) return;
    state.text = state.text.slice(0, -1) || "0";
}

function press({ digit, operator, action }) {
    if (digit !== undefined) enterDigit(digit);
    else if (operator !== undefined) chooseOperator(operator);
    else if (action === "equals") showResult();
    else if (action === "back") removeDigit();
    else if (action === "clear") state = { ...start };
    render();
}

keys.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button) press(button.dataset);
});

const KEYS = {
    Enter: { action: "equals" },
    "=": { action: "equals" },
    Backspace: { action: "back" },
    Escape: { action: "clear" }
};

document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key === "Enter" && event.target.closest("button")) return; // the browser clicks it

    let command = KEYS[event.key];
    if (/^[\d.]$/.test(event.key)) command = { digit: event.key };
    if (["+", "-", "*", "/"].includes(event.key)) command = { operator: event.key };
    if (!command) return;

    event.preventDefault();
    press(command);
});

render();
