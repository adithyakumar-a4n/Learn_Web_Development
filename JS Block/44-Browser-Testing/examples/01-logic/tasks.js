export function toggle(tasks, id) {
    return tasks.map((task) => task.id === id ? { ...task, done: !task.done } : task);
}

export const countOpen = (tasks) => tasks.filter((task) => !task.done).length;
