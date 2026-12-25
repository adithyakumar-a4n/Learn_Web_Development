// Heading editor: run the visitor's code with the page title as "title".
const heading = document.querySelector("#title");
const headingCode = document.querySelector("#heading-code");
const headingError = document.querySelector("#heading-error");
const headingText = heading.textContent;

function resetHeading() {
    heading.textContent = headingText;
    heading.removeAttribute("style");
    headingError.textContent = "";
}

function runHeading() {
    resetHeading();
    try {
        new Function("title", headingCode.value)(heading);
    } catch (error) {
        headingError.textContent = `${error.name}: ${error.message}`;
    }
}

document.querySelector("#heading-run").addEventListener("click", runHeading);
document.querySelector("#heading-reset").addEventListener("click", () => {
    headingCode.value = headingCode.defaultValue;
    resetHeading();
});
document.querySelector("#heading-editor").hidden = false;

// Playground: build a page from the three boxes, and show what it writes to the console.
// The sandbox keeps the code away from this page and from the saved progress.
const boxes = ["html", "css", "js"].map((name) => document.querySelector(`#${name}-code`));
const result = document.querySelector("#result");
const playgroundOutput = document.querySelector("#playground-output");
let stopPlayground = () => {};

function runPlayground() {
    const [html, css, js] = boxes.map((box) => box.value);
    stopPlayground();
    stopPlayground = runPage(result, { html, css, js }, playgroundOutput);
}

document.querySelector("#playground-run").addEventListener("click", runPlayground);
document.querySelector("#playground-reset").addEventListener("click", () => {
    for (const box of boxes) box.value = box.defaultValue;
    runPlayground();
});
for (const box of boxes) {
    box.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            runPlayground();
        }
    });
}
document.querySelector("#playground-bar").hidden = false;
runPlayground();

// Progress: remember finished lessons in this browser.
const KEY = "learn-js-lessons";
const items = [...document.querySelectorAll("[data-lesson]")];
const stages = [...document.querySelectorAll(".stage")];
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

    for (const stage of stages) {
        const inside = [...stage.querySelectorAll("[data-lesson]")];
        const ready = inside.filter((item) => done.has(item.dataset.lesson)).length;
        stage.querySelector(".count").textContent = `${ready} of ${inside.length} done`;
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

// Open only the part with the next lesson, so that nobody has to search for it.
const current = (findNext() ?? items[0]).closest(".stage");
for (const stage of stages) stage.open = stage === current;
