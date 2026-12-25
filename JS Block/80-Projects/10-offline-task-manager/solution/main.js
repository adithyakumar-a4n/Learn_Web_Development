import { addTask, countOpen, filterTasks, insertTask, removeTask, toggleTask } from "./tasks.js";
import { loadTasks, saveTasks } from "./storage.js";
import { startOffline } from "./offline.js";

const FILTERS = ["all", "open", "done"];
const form = document.querySelector("#add");
const filters = document.querySelector("#filters");
const list = document.querySelector("#tasks");
const template = document.querySelector("#task");
const undo = document.querySelector("#undo");
const status = document.querySelector("#status");

let tasks = loadTasks();
let removed = null; // { task, position } for "Undo"

function getFilter() {
    const filter = new URLSearchParams(location.search).get("show");
    return FILTERS.includes(filter) ? filter : "all";
}

function createRow(task) {
    const row = template.content.cloneNode(true).querySelector("li");
    const box = row.querySelector("input");
    const button = row.querySelector("button");

    row.dataset.id = task.id;
    row.classList.toggle("done", task.done);
    row.querySelector("span").textContent = task.text;
    box.checked = task.done;
    button.setAttribute("aria-label", `Remove ${task.text}`);
    return row;
}

function render() {
    const filter = getFilter();
    list.replaceChildren(...filterTasks(tasks, filter).map(createRow));

    for (const link of filters.querySelectorAll("a")) {
        link.setAttribute("aria-current", link.dataset.filter === filter);
    }

    document.querySelector("#summary").textContent = tasks.length === 0
        ? "Nothing to do. Enjoy your tea."
        : `${countOpen(tasks)} of ${tasks.length} open`;
    undo.hidden = removed === null;
}

function update(newTasks, message) {
    tasks = newTasks;
    status.textContent = saveTasks(tasks) ? message : "Your browser does not allow saving. The tasks stay until you close the page.";
    render();
}

// Rendering replaces the rows, so give the focus to the matching new element.
function focusIn(id, selector) {
    const row = [...list.children].find((row) => row.dataset.id === id);
    (row?.querySelector(selector) ?? document.querySelector("h1")).focus();
}

form.addEventListener("submit", (event) => {
    event.preventDefault();
    const { text } = form.elements;
    if (text.value.trim() === "") return;
    update(addTask(tasks, text.value), "The task was added.");
    form.reset();
    text.focus();
});

list.addEventListener("change", (event) => {
    const { id } = event.target.closest("li").dataset;
    const row = event.target.closest("li");
    const next = row.nextElementSibling ?? row.previousElementSibling;
    update(toggleTask(tasks, id), "The task was changed.");
    const visible = [...list.children].some((row) => row.dataset.id === id);
    focusIn(visible ? id : next?.dataset.id, "input");
});

list.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    const row = button.closest("li");
    const next = row.nextElementSibling ?? row.previousElementSibling;
    const position = tasks.findIndex((task) => task.id === row.dataset.id);

    removed = { task: tasks[position], position };
    update(removeTask(tasks, row.dataset.id), "The task was removed.");
    focusIn(next?.dataset.id, "button");
});

undo.addEventListener("click", () => {
    const { task, position } = removed;
    removed = null;
    update(insertTask(tasks, task, position), "The task is back.");
    focusIn(task.id, "input");
});

filters.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    history.pushState(null, "", link.href);
    render();
});

addEventListener("popstate", render);

// Another tab changed the list.
addEventListener("storage", () => {
    tasks = loadTasks();
    removed = null;
    render();
});

render();
startOffline();
