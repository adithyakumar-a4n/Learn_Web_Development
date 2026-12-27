// The rules of the program. This file knows nothing about the page.
// Never change the list that you receive. Return a new one.

export function addTask(tasks, text, id = crypto.randomUUID()) {
    return tasks;
}

export function toggleTask(tasks, id) {
    return tasks;
}

export function removeTask(tasks, id) {
    return tasks;
}

// Puts a task back at a position, for "Undo".
export function insertTask(tasks, task, position) {
    return tasks;
}

// filter is "all", "open" or "done"
export function filterTasks(tasks, filter) {
    return tasks;
}

export function countOpen(tasks) {
    return 0;
}
