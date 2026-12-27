export function addTask(tasks, text, id = crypto.randomUUID()) {
    return [...tasks, { id, text: text.trim(), done: false }];
}

export function toggleTask(tasks, id) {
    return tasks.map((task) => task.id === id ? { ...task, done: !task.done } : task);
}
