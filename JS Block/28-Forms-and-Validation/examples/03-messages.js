const form = document.querySelector("form");
const email = form.elements.email;
const error = document.querySelector("#email-error");

function check() {
    let message = "";
    if (email.validity.valueMissing) message = "Enter your email address.";
    else if (email.validity.typeMismatch) message = "Write it like name@example.com.";

    error.textContent = message;
    email.setAttribute("aria-invalid", message !== "");
    return message === "";
}

form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!check()) {
        email.focus();
        return;
    }

    document.querySelector("#status").textContent = "Thank you!";
});

email.addEventListener("change", check);
