const result = document.querySelector("#result");
globalThis.attack = () => { result.textContent = "The attack worked"; };

document.addEventListener("securitypolicyviolation", (event) => {
    result.textContent = `Blocked: ${event.violatedDirective}`;
});

document.querySelector("#comment").innerHTML = `<img src="" onerror="attack()">`;
