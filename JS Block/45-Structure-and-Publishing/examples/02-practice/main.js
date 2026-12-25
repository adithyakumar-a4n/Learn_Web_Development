import { addTask, toggleTask } from "./tasks.js";
import { loadTasks, saveTasks } from "./storage.js";

const form = document.querySelector("form");
const list = document.querySelector("ul");
let tasks = loadTasks();

function createRow(task) {
    const row = document.createElement("li");
    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = task.done;
    box.addEventListener("change", () => update(toggleTask(tasks, task.id)));
    label.append(box, " ", task.text);
    row.append(label);
    return row;
}

function render() {
    list.replaceChildren(...tasks.map(createRow));
}

function update(newTasks) {
    tasks = newTasks;
    saveTasks(tasks);
    render();
}

form.addEventListener("submit", (event) => {
    event.preventDefault();
    update(addTask(tasks, form.elements.task.value));
    form.reset();
});

render();
