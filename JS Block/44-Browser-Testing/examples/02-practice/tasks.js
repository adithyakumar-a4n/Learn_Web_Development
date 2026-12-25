export const countOpen = (tasks) => tasks.filter((task) => !task.done).length;
