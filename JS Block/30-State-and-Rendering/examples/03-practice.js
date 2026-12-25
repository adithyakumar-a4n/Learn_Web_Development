let tasks = [
    { id: 1, text: "Buy rice", done: true },
    { id: 2, text: "Call home", done: false }
];

const list = document.querySelector("ul");
const clear = document.querySelector("#clear");

function render() {
    list.replaceChildren(...tasks.map((task) => {
        const row = document.createElement("li");
        const button = document.createElement("button");
        button.textContent = `Remove ${task.text}`;
        button.dataset.id = task.id;
        row.append(task.text, task.done ? " (done) " : " ", button);
        return row;
    }));
    clear.hidden = !tasks.some((task) => task.done);
}

list.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    tasks = tasks.filter((task) => task.id !== Number(button.dataset.id));
    render();
});

clear.addEventListener("click", () => {
    tasks = tasks.filter((task) => !task.done);
    render();
});

render();
