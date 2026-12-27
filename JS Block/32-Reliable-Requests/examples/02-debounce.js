function debounce(action, delay) {
    let timer;

    return (...values) => {
        clearTimeout(timer);
        timer = setTimeout(() => action(...values), delay);
    };
}

let searches = 0;

const search = debounce((text) => {
    searches++;
    document.querySelector("output").textContent = `${searches}, last: ${text}`;
}, 400);

document.querySelector("input").addEventListener("input", (event) => {
    search(event.target.value);
});
