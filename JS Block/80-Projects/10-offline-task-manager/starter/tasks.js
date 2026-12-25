export function addTask(tasks, text, id = crypto.randomUUID()) {
    const trimmed = text.trim();
    return trimmed === "" ? tasks : [...tasks, { id, text: trimmed, done: false }];
}

export function toggleTask(tasks, id) {
    return tasks.map((task) => task.id === id ? { ...task, done: !task.done } : task);
}

export function removeTask(tasks, id) {
    return tasks.filter((task) => task.id !== id);
}

export function insertTask(tasks, task, position) {
    return tasks.toSpliced(position, 0, task);
}

export function filterTasks(tasks, filter) {
    if (filter === "open") return tasks.filter((task) => !task.done);
    if (filter === "done") return tasks.filter((task) => task.done);
    return tasks;
}

export const countOpen = (tasks) => filterTasks(tasks, "open").length;
