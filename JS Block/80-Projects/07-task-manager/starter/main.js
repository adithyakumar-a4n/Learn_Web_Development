import { addTask, countOpen, filterTasks, insertTask, removeTask, toggleTask } from "./tasks.js";
import { loadTasks, saveTasks } from "./storage.js";

let tasks = loadTasks();

// Step 3: render() shows the tasks, the summary and the current filter.

// Step 4: update(newTasks) stores the new list, saves it and renders.

// Step 5: listeners for adding, ticking and removing.

// Step 6: the filter in the address, with history.pushState and popstate.

// Step 7: "Undo removing", messages and the keyboard focus.
