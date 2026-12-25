const MINIMUM_AGE = 16;
const form = document.querySelector("form");
const { elements } = form;
const status = document.querySelector("#status");
const fields = [...elements].filter((element) => element.name);

const EMPTY = {
    name: "Please enter your name.",
    email: "Please enter your email address.",
    birthday: "Please enter your date of birth.",
    password: "Please choose a password.",
    repeat: "Please repeat the password.",
    terms: "Please agree to the rules first."
};

function getAge(birthday, today = new Date()) {
    const [year, month, day] = birthday.split("-").map(Number);
    const hadBirthday = today.getMonth() + 1 > month
        || (today.getMonth() + 1 === month && today.getDate() >= day);
    return today.getFullYear() - year - (hadBirthday ? 0 : 1);
}

function getMessage(field) {
    const { validity, name, value } = field;
    if (validity.valueMissing || (name === "name" && value.trim() === "")) return EMPTY[name];
    if (validity.typeMismatch) return "Please write it like name@example.com.";
    if (name === "birthday" && getAge(value) < MINIMUM_AGE) return `You must be at least ${MINIMUM_AGE} years old.`;
    if (name === "password" && value.length < field.minLength) {
        return `Please use at least ${field.minLength} characters. ${field.minLength - value.length} are missing.`;
    }
    if (name === "repeat" && value !== elements.password.value) return "The two passwords are different.";
    return "";
}

function check(field) {
    const message = getMessage(field);
    document.querySelector(`#${field.id}-error`).textContent = message;
    field.setAttribute("aria-invalid", message !== "");
    return message === "";
}

form.addEventListener("change", (event) => {
    if (!event.target.name) return;
    check(event.target);
    // A new password can make the repeated one wrong, or right again.
    if (event.target === elements.password && elements.repeat.value) check(elements.repeat);
});

// While a message is visible, remove it as soon as the value is right.
form.addEventListener("input", (event) => {
    if (event.target.getAttribute("aria-invalid") === "true") check(event.target);
});

form.addEventListener("submit", (event) => {
    event.preventDefault();
    status.textContent = "";

    const wrong = fields.filter((field) => !check(field));
    if (wrong.length > 0) {
        wrong[0].focus();
        return;
    }

    const { name, email } = Object.fromEntries(new FormData(form));
    form.reset();
    for (const field of fields) field.removeAttribute("aria-invalid");
    status.textContent = `Thank you, ${name.trim()}. You are registered with ${email}.`;
});

document.querySelector("#show-password").addEventListener("click", (event) => {
    const button = event.currentTarget;
    const show = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", show);
    elements.password.type = show ? "text" : "password";
    elements.repeat.type = show ? "text" : "password";
});
