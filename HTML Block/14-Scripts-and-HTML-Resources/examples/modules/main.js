import { createLessonMessage } from "./message.js";

const status = document.querySelector("#module-status");

if (status) {
  status.textContent = createLessonMessage("HTML resources");
}
