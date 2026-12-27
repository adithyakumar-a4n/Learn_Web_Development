const display = document.querySelector("#display");
const keys = document.querySelector("#keys");

// The complete state of the calculator.
const state = {
    text: "0",        // what the display shows
    first: null,      // the number before the operator
    operator: null,   // "+", "-", "*" or "/"
    fresh: true       // true: the next digit starts a new number
};

function render() {
    display.textContent = state.text;
}

// Step 1: enterDigit(digit)

// Step 2: calculate(first, operator, second) returns the result

// Step 3: chooseOperator(operator) and showResult()

// Step 4: clear() and removeDigit()

// Step 5: one click listener on "keys"

// Step 6: the keyboard

render();
