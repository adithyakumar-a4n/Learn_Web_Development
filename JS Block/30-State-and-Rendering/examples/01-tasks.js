let tasks = [
    { id: 1, text: "Buy rice", done: true },
    { id: 2, text: "Call home", done: false }
];

const form = document.querySelector("form");
const list = document.querySelector("ul");

function createRow(task) {
    const row = document.createElement("li");
    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = task.done;
    box.dataset.id = task.id;
    label.append(box, " ", task.text);
    row.append(label);
    return row;
}

function render() {
    list.replaceChildren(...tasks.map(createRow));
    const open = tasks.filter((task) => !task.done).length;
    document.querySelector("#summary").textContent = `${open} of ${tasks.length} open`;
}

form.addEventListener("submit", (event) => {
    event.preventDefault();
    tasks = [...tasks, { id: Date.now(), text: form.elements.task.value, done: false }];
    form.reset();
    render();
});

list.addEventListener("change", (event) => {
    const id = Number(event.target.dataset.id);
    tasks = tasks.map((task) => task.id === id ? { ...task, done: !task.done } : task);
    render();
});

render();
