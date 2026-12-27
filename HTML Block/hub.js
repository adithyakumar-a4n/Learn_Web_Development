// Heading editor: put the visitor's HTML into the page title. Only simple text elements are kept.
const heading = document.querySelector("#title");
const headingHtml = document.querySelector("#heading-html");
const ALLOWED = ["B", "BR", "CODE", "DEL", "EM", "I", "INS", "MARK", "S", "SMALL", "STRONG", "SUB", "SUP", "U"];

function copyAllowed(from, to) {
    for (const node of from.childNodes) {
        if (node.nodeType === Node.TEXT_NODE) {
            to.append(node.data);
        } else if (node.nodeType === Node.ELEMENT_NODE) {
            let target = to;
            if (ALLOWED.includes(node.tagName)) {
                target = document.createElement(node.tagName);
                to.append(target);
            }
            copyAllowed(node, target);
        }
    }
}

function writeHeading() {
    const page = new DOMParser().parseFromString(headingHtml.value, "text/html");
    heading.replaceChildren();
    copyAllowed(page.body, heading);
}

headingHtml.addEventListener("input", writeHeading);
document.querySelector("#heading-reset").addEventListener("click", () => {
    headingHtml.value = headingHtml.defaultValue;
    writeHeading();
});
document.querySelector("#heading-editor").hidden = false;
writeHeading();

// Playground: show the HTML from the text box in the result frame.
const code = document.querySelector("#code");
const result = document.querySelector("#result");

function showResult() {
    result.srcdoc = code.value;
}

code.addEventListener("input", showResult);
showResult();

// Progress: remember finished lessons in this browser.
const KEY = "learn-html-done";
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
