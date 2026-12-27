import { allNotes, addNote, removeNote } from "./db.js";

const form = document.querySelector("form");
const list = document.querySelector("ul");

async function render() {
    const notes = await allNotes();

    list.replaceChildren(...notes.map((note) => {
        const row = document.createElement("li");
        const button = document.createElement("button");
        button.textContent = "Remove";
        button.setAttribute("aria-label", `Remove ${note.text}`);
        button.dataset.id = note.id;
        row.append(note.text, " ", button);
        return row;
    }));
}

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    await addNote(form.elements.note.value);
    form.reset();
    render();
});

list.addEventListener("click", async (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    await removeNote(Number(button.dataset.id));
    render();
});

render();
