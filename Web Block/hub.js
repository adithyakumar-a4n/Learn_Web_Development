// The address explorer (course.js)
createAddressExplorer(document.querySelector("#address"), document.querySelector(".address-parts"));
document.querySelector("#explorer").hidden = false;

// Playground: a pretend café that answers requests (cafe-server.js)
createCafe({
    request: document.querySelector("#cafe-request"),
    sendButton: document.querySelector("#cafe-send"),
    presets: document.querySelector("#cafe-presets"),
    response: document.querySelector("#cafe-response"),
    page: document.querySelector("#cafe-page"),
});
document.querySelector("#playground-buttons").hidden = false;

// Progress: remember finished lessons in this browser.
const KEY = "learn-web-lessons";
const items = [...document.querySelectorAll("[data-lesson]")];
const parts = [...document.querySelectorAll(".part")];
const start = document.querySelector("#start");
const nextNote = document.createElement("span");
nextNote.className = "next-note";
nextNote.textContent = "Next lesson";
let done = new Set();

try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (Array.isArray(saved)) done = new Set(saved);
} catch {
    // Storage is blocked or damaged. Progress starts empty.
}

const findNext = () => items.find((item) => !done.has(item.dataset.lesson));

function update() {
    for (const item of items) {
        const isDone = done.has(item.dataset.lesson);
        item.classList.toggle("done", isDone);
        item.querySelector("input").checked = isDone;
    }

    const count = items.filter((item) => done.has(item.dataset.lesson)).length;
    document.querySelector("#progress-text").textContent = `${count} of ${items.length} done`;
    document.querySelector("#bar").value = count;
    document.querySelector("#reset").hidden = count === 0;

    for (const part of parts) {
        const inside = [...part.querySelectorAll("[data-lesson]")];
        const ready = inside.filter((item) => done.has(item.dataset.lesson)).length;
        part.querySelector(".count").textContent = `${ready} of ${inside.length} done`;
    }

    const next = findNext();
    items.forEach((item) => item.classList.toggle("next", item === next));
    if (next) next.append(nextNote);
    else nextNote.remove();

    if (count > 0 && next) {
        const link = next.querySelector("a");
        start.href = link.href;
        start.textContent = `Continue with ${link.textContent}`;
    } else if (count > 0) {
        start.href = "revise.html";
        start.textContent = "All done. Revise and test yourself";
    } else {
        start.href = items[0].querySelector("a").href;
        start.textContent = "Start with lesson 0";
    }
}

function save() {
    try {
        localStorage.setItem(KEY, JSON.stringify([...done]));
    } catch {
        // Progress still works until the page is closed.
    }
    update();
}

for (const item of items) {
    const label = document.createElement("label");
    const box = document.createElement("input");
    const hint = document.createElement("span");
    box.type = "checkbox";
    hint.className = "visually-hidden";
    hint.textContent = `: ${item.querySelector("a").textContent}`;
    label.append(box, " Done", hint);
    box.addEventListener("change", () => {
        if (box.checked) done.add(item.dataset.lesson);
        else done.delete(item.dataset.lesson);
        save();
    });
    item.append(label);
}

document.querySelector("#reset").addEventListener("click", () => {
    if (!confirm("Clear the progress of all lessons?")) return;
    done.clear();
    save();
    start.focus();
});

document.querySelector("#progress").hidden = false;
update();
