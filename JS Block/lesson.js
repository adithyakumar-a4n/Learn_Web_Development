// Run buttons for the examples inside the lessons.
// Without JavaScript, each lesson still shows the code and its output as plain text.
// The home page uses startConsole() too, for the playground.

const TIME_LIMIT = 2000; // milliseconds before code that never ends is stopped

// This function is copied into the place where the example runs. It must not use anything from outside.
// It replaces console.log and its friends, and sends each line to the page.
function startConsole(send) {
    const LINE_LIMIT = 200;
    let lines = 0;

    function show(value, inside = false, parents = []) {
        if (typeof value === "string") return inside ? JSON.stringify(value) : value;
        if (typeof value === "bigint") return `${value}n`;
        if (Object.is(value, -0)) return "-0";
        if (typeof value === "function") {
            const isClass = /^class\b/.test(Function.prototype.toString.call(value));
            return `[${isClass ? "class" : "Function"}: ${value.name || "no name"}]`;
        }
        if (typeof value !== "object" || value === null) return String(value);
        if (value instanceof Error) return `${value.name}: ${value.message}`;
        if (value instanceof Date) return Number.isNaN(value.getTime()) ? "Invalid Date" : value.toISOString();
        if (value instanceof RegExp) return String(value);
        if (parents.includes(value)) return "[Circular]";

        const next = [...parents, value];
        const list = (items) => items.map((item) => show(item, true, next)).join(", ");
        if (Array.isArray(value)) return `[${list(value)}]`;
        if (value instanceof Set) return `Set(${value.size}) {${list([...value])}}`;
        if (value instanceof Map) {
            const pairs = [...value].map(([key, item]) => `${show(key, true, next)} => ${show(item, true, next)}`);
            return `Map(${value.size}) {${pairs.join(", ")}}`;
        }

        const pairs = Object.keys(value).map((key) => {
            const name = /^[\p{L}_$][\p{L}\p{N}_$]*$/u.test(key) ? key : JSON.stringify(key);
            return `${name}: ${show(value[key], true, next)}`;
        });
        const type = Object.getPrototypeOf(value)?.constructor?.name ?? "";
        const label = type && type !== "Object" ? `${type} ` : "";
        return pairs.length > 0 ? `${label}{ ${pairs.join(", ")} }` : `${label}{}`;
    }

    function print(kind, values) {
        lines += 1;
        if (lines <= LINE_LIMIT) send({ kind, text: values.map((value) => show(value)).join(" ") });
        else if (lines === LINE_LIMIT + 1) send({ kind: "warning", text: `Only the first ${LINE_LIMIT} lines are shown.` });
    }

    for (const name of ["log", "info", "debug"]) console[name] = (...values) => print("log", values);
    console.warn = (...values) => print("warning", values);
    console.error = (...values) => print("error", values);

    // A rejected promise that nobody handles does not cause a normal error event.
    globalThis.addEventListener?.("unhandledrejection", (event) => {
        event.preventDefault();
        print("error", [`Uncaught (in promise) ${show(event.reason)}`]);
    });
}

// Add one line to an output box. textContent keeps the text as text, never as HTML.
function addLine(output, { kind, text }) {
    const line = document.createElement("span");
    line.className = kind;
    line.textContent = `${text}\n`;
    output.append(line);
}

// Browsers word this slightly differently. Give every error the same start.
function describeError(message, line) {
    const text = `Uncaught ${message.replace(/^Uncaught (Error: Uncaught )?/, "")}`;
    return line > 0 ? `${text} (line ${line})` : text;
}

// Run the code in a worker: a separate place that cannot freeze or change this page.
function runCode(code, output) {
    const strict = /^\s*["']use strict["']/.test(code) ? '"use strict"; ' : ""; // only works on the first line
    const setup = `${strict}(${startConsole})((line) => postMessage(line)); setTimeout(() => postMessage("finished"));`;
    const setupLines = setup.split("\n").length;
    const address = URL.createObjectURL(new Blob([`${setup}\n${code}`], { type: "text/javascript" }));
    const worker = new Worker(address);

    const limit = setTimeout(() => {
        worker.terminate();
        addLine(output, { kind: "error", text: "Stopped. This code did not finish, so look for a loop that never ends." });
    }, TIME_LIMIT);

    worker.addEventListener("message", ({ data }) => {
        if (data === "finished") clearTimeout(limit);
        else addLine(output, data);
    });
    worker.addEventListener("error", (event) => {
        clearTimeout(limit);
        event.preventDefault();
        addLine(output, { kind: "error", text: describeError(event.message ?? "Error", event.lineno - setupLines) });
    });

    return () => {
        clearTimeout(limit);
        worker.terminate();
        URL.revokeObjectURL(address);
    };
}

// "</script>" inside the visitor's code would end the script too early.
function protect(code) {
    return code.replace(/<\/(script)/gi, "<\\/$1");
}

// Show a small page in a frame. The sandbox keeps its code away from this page.
function runPage(frame, { html, css, js }, output) {
    const setup = `
        (${startConsole})((line) => parent.postMessage(line, "*"));
        addEventListener("error", ({ message, lineno }) => parent.postMessage({ kind: "uncaught", text: message, line: lineno }, "*"));`;
    const start = `<!DOCTYPE html><style>${css}</style>${html}<script>${protect(setup)}</script><script>\n`;
    const linesBefore = start.split("\n").length - 1; // to report the right line in errors

    function receive(event) {
        if (event.source !== frame.contentWindow) return;
        const { kind, text, line } = event.data ?? {};
        if (typeof text !== "string") return;
        if (kind === "uncaught") addLine(output, { kind: "error", text: describeError(text, line - linesBefore) });
        else addLine(output, { kind: String(kind), text });
    }

    output.replaceChildren();
    addEventListener("message", receive);
    frame.srcdoc = `${start}${protect(js)}\n</script>`;
    return () => removeEventListener("message", receive);
}

// Turn one example into an editor with Run and Reset buttons.
function makeEditor(figure) {
    const code = figure.querySelector("pre.js");
    const output = figure.querySelector("pre.output");
    const frame = figure.querySelector("iframe");
    const title = figure.querySelector("figcaption").textContent;
    const read = (name) => figure.querySelector(`pre.${name}`)?.textContent ?? "";
    const html = read("html");
    const css = read("css");
    const start = code.textContent;
    const startOutput = output.textContent;

    const editor = document.createElement("textarea");
    editor.className = "editor";
    editor.value = start;
    editor.rows = start.split("\n").length;
    editor.spellcheck = false;
    editor.autocapitalize = "off";
    editor.setAttribute("aria-label", `Code: ${title}`);

    const bar = document.createElement("div");
    const run = document.createElement("button");
    const reset = document.createElement("button");
    const hint = document.createElement("span");
    bar.className = "run";
    run.type = reset.type = "button";
    run.textContent = "Run";
    reset.textContent = "Reset";
    hint.textContent = "Change the code, then press Run or Ctrl + Enter.";
    bar.append(run, reset, hint);

    let stop = () => {};

    function runEditor() {
        stop();
        output.replaceChildren();
        try {
            stop = frame
                ? runPage(frame, { html, css, js: editor.value }, output)
                : runCode(editor.value, output);
        } catch {
            addLine(output, { kind: "error", text: "This browser cannot run code here. Open the example file instead." });
        }
    }

    run.addEventListener("click", runEditor);
    editor.addEventListener("keydown", (event) => {
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            runEditor();
        }
    });
    reset.addEventListener("click", () => {
        editor.value = start;
        if (frame) return runEditor();
        stop();
        output.textContent = startOutput;
    });

    output.setAttribute("role", "status");
    code.replaceWith(editor, bar);
    if (frame) runEditor();
}

document.querySelectorAll(".demo[data-run]").forEach(makeEditor);
