const KEY = "offline-task-manager";

const isTask = (task) => typeof task?.id === "string"
    && typeof task.text === "string"
    && typeof task.done === "boolean";

export function loadTasks() {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY));
        return Array.isArray(saved) ? saved.filter(isTask) : [];
    } catch {
        return [];
    }
}

export function saveTasks(tasks) {
    try {
        localStorage.setItem(KEY, JSON.stringify(tasks));
        return true;
    } catch {
        return false;
    }
}
