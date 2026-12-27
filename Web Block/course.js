// Tools for the interactive parts of this course. The lessons can be read without them.

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const SVG = "http://www.w3.org/2000/svg";
const ASK = "#00756b"; // requests are green
const ANSWER = "#b4540a"; // responses are orange
const LOST = "#b91c1c";
const PACE = 1.4; // makes every message slower (more than 1) or faster (less than 1)

function make(tag, properties = {}, ...children) {
    const element = Object.assign(document.createElement(tag), properties);
    element.append(...children);
    return element;
}

// Moves labelled messages between places in a picture.
function createMessenger(svg, layer, places) {
    let moving = [];

    const getSize = () => parseFloat(svg.style.getPropertyValue("--label")) || 15;

    // The box follows the size of the text, which stays readable on small screens.
    function fit(group) {
        const size = getSize();
        const [box, text] = group.children;
        const width = text.getComputedTextLength() + size;
        box.setAttribute("width", width);
        box.setAttribute("height", size * 1.8);
        box.setAttribute("x", -width / 2);
        box.setAttribute("y", -size * 0.9);
    }

    function send(label, route, { color = ASK, time = 1800, delay = 0, leave = false, end = [0, 0] } = {}) {
        if (calm && leave) return;
        const points = route.map((name) => [...places[name]]);
        const last = points.at(-1);
        last[0] += end[0];
        last[1] += end[1];

        const group = document.createElementNS(SVG, "g");
        const box = document.createElementNS(SVG, "rect");
        const text = document.createElementNS(SVG, "text");
        text.textContent = label;
        text.style.fill = "#fff";
        text.setAttribute("dy", "0.35em");
        box.setAttribute("rx", 5);
        box.style.fill = color;
        group.append(box, text);
        layer.append(group);
        fit(group);

        const parts = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
        const total = parts.reduce((sum, part) => sum + part, 0) || 1;
        let gone = 0;
        const frames = points.map(([x, y], i) => {
            gone += i ? parts[i - 1] : 0;
            return { transform: `translate(${x}px, ${y}px)`, offset: Math.min(1, gone / total) };
        });
        const options = { delay: delay * PACE, duration: time * PACE, fill: "both" };
        const ride = group.animate(frames, { ...options, easing: "ease-in-out" });
        const fade = group.animate(
            [{ opacity: 0 }, { opacity: 1, offset: 0.05 }, { opacity: 1, offset: 0.92 }, { opacity: leave ? 0 : 1 }],
            options,
        );
        moving.push(ride, fade);
        if (calm) for (const animation of [ride, fade]) animation.finish();
    }

    function clear() {
        for (const animation of moving) animation.cancel();
        moving = [];
        layer.replaceChildren();
    }

    return { send, clear, refit: () => [...layer.children].forEach(fit) };
}

// Keeps the text of a picture readable, whatever the width of the page is.
function keepLabelsReadable(svg, after) {
    new ResizeObserver(() => {
        const width = svg.getBoundingClientRect().width;
        if (!width) return;
        const size = (width < 500 ? 11.5 : 15) * svg.viewBox.baseVal.width / width;
        svg.style.setProperty("--label", `${Math.min(size, 23)}px`);
        after?.();
    }).observe(svg);
}

// "2-4" means steps 2 to 4. "photo:3" means step 3 of the story "photo".
function isOn(rule, story, step) {
    return rule.split(" ").some((part) => {
        const [name, range] = part.includes(":") ? part.split(":") : [story, part];
        const [from, to = from] = range.split("-").map(Number);
        return name === story && step >= from && step <= to;
    });
}

// A picture that is told step by step. The text is in the HTML, as one list for each story.
// moves[story][step] sends the messages of that step.
// model describes the 3D scene (model.js). Without 3D, the flat picture in the HTML does the same.
function createFlow(selector, { places = {}, moves = {}, model: scene } = {}) {
    const root = document.querySelector(selector);
    const svg = root.querySelector("svg");
    const stories = [...root.querySelectorAll(".told")];
    const flat = createMessenger(svg, svg.querySelector(".messages"), places);
    let model = null;
    let list = stories[0];
    let step = 1;

    const next = make("button", { type: "button", className: "main" });
    const back = make("button", { type: "button", textContent: "Back" });
    const place = make("p", { className: "place" });
    const stage = make("div", { className: "scene" });
    const panel = make("div", { className: "panel" });

    function show() {
        const items = [...list.children];
        const story = list.dataset.story;
        const busy = (items[step - 1].dataset.busy ?? "").split(" ").filter(Boolean);
        flat.clear();
        model?.clear();
        for (const other of stories) other.hidden = other !== list;
        items.forEach((item, i) => { item.hidden = i !== step - 1; });
        for (const part of svg.querySelectorAll("[data-on]")) part.classList.toggle("off", !isOn(part.dataset.on, story, step));
        for (const thing of svg.querySelectorAll("[data-name]")) thing.classList.toggle("busy", busy.includes(thing.dataset.name));
        model?.set({
            busy,
            secure: Boolean(scene.secure && isOn(scene.secure, story, step)),
            hidden: Object.entries(scene.show ?? {}).filter(([, rule]) => !isOn(rule, story, step)).map(([name]) => name),
            screens: scene.screens?.(story, step) ?? {},
        });
        moves[story]?.[step]?.((model ?? flat).send);
        place.textContent = `Step ${step} of ${items.length}`;
        next.textContent = step === items.length ? "Start again" : "Next step";
        back.disabled = step === 1;
    }

    next.addEventListener("click", () => { step = step % list.children.length + 1; show(); });
    back.addEventListener("click", () => {
        step -= 1;
        show();
        if (step === 1) next.focus();
    });

    if (stories.length > 1) {
        const choices = make("fieldset", { className: "choices" }, make("legend", { textContent: root.dataset.question }));
        for (const story of stories) {
            const input = make("input", { type: "radio", name: selector, checked: story === list });
            input.addEventListener("change", () => { list = story; step = 1; show(); });
            choices.append(make("label", {}, input, ` ${story.dataset.title}`));
        }
        svg.before(choices);
    }
    svg.before(stage);
    stage.append(svg);
    stage.after(panel);
    panel.append(place, ...stories, make("div", { className: "controls" }, back, next));
    for (const story of stories) story.setAttribute("aria-live", "polite");
    root.classList.add("ready");
    keepLabelsReadable(svg, flat.refit);
    show();

    // The model is built shortly before the reader reaches it.
    if (!scene) return;
    new IntersectionObserver((entries, observer) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer.disconnect();
        try {
            stage.classList.add("live");
            model = createModel(stage, scene);
            show();
        } catch (error) {
            stage.classList.remove("live");
            console.info("The 3D model is not available:", error.message);
        }
    }, { rootMargin: "400px" }).observe(stage);
}

// Sort things into two groups, and learn why.
function createSort(selector) {
    const root = document.querySelector(selector);
    const items = [...root.children];
    const score = make("p", { className: "now" });
    score.setAttribute("role", "status");
    const right = new Set();

    for (const item of items) {
        const reason = item.querySelector(".why");
        const buttons = ["a", "b"].map((answer) => {
            const button = make("button", { type: "button", textContent: root.dataset[answer] });
            button.addEventListener("click", () => {
                const correct = item.dataset.answer === answer;
                for (const other of buttons) other.setAttribute("aria-pressed", other === button);
                item.classList.toggle("right", correct);
                item.classList.toggle("wrong", !correct);
                reason.hidden = false;
                if (correct) right.add(item);
                else right.delete(item);
                score.textContent = `${correct ? "Correct" : "Not quite"}. ${right.size} of ${items.length} are right.`;
            });
            return button;
        });
        reason.hidden = true;
        reason.before(make("span", { className: "controls" }, ...buttons));
    }
    root.after(score);
}

// Takes an address apart and explains every part that it has.
function explainAddress(text) {
    let url;
    try {
        url = new URL(text.trim());
    } catch {
        return null;
    }
    if (!/^https?:$/.test(url.protocol)) return null;
    const port = url.port || (url.protocol === "https:" ? "443" : "80");
    return [
        ["Scheme", url.protocol.slice(0, -1), url.protocol === "https:" ? "Talk with HTTP, encrypted" : "Talk with HTTP, not encrypted"],
        ["Host", url.hostname, "Which server to ask"],
        ["Port", port, url.port ? "Which door of the server" : "Which door of the server. You did not write it, so the browser uses the usual one"],
        ["Path", url.pathname, "Which page or file"],
        ...[...url.searchParams].map(([name, value]) => ["Query", `${name} = ${value}`, "Extra information for the server"]),
        ...(url.hash ? [["Fragment", url.hash, "Which part of the page. The browser keeps it and does not send it"]] : []),
    ];
}

function createAddressExplorer(input, output) {
    const show = () => {
        const parts = explainAddress(input.value);
        output.replaceChildren(...(parts
            ? parts.map(([name, value, meaning]) => make("li", {}, make("strong", { textContent: name }), " ", make("code", { textContent: value }), make("span", { textContent: meaning })))
            : [make("li", { textContent: "This is not a complete web address. It must start with https:// or http://" })]));
    };
    input.addEventListener("input", show);
    show();
}

// Lesson pages: the list of sections stays open on wide screens and shows where the reader is.
const toc = document.querySelector(".toc");
if (toc) {
    const wide = matchMedia("(min-width: 64rem)");
    const adapt = () => { toc.open = wide.matches; };
    wide.addEventListener("change", adapt);
    adapt();
    const links = [...toc.querySelectorAll("a")];
    const headings = links.map((link) => document.querySelector(link.hash));
    const mark = () => {
        const passed = headings.filter((heading) => heading.getBoundingClientRect().top < innerHeight * 0.35).length;
        links.forEach((link, i) => {
            if (i === Math.max(0, passed - 1)) link.setAttribute("aria-current", "true");
            else link.removeAttribute("aria-current");
        });
    };
    addEventListener("scroll", mark, { passive: true });
    mark();
}

// The lesson menu closes with Escape, or when the reader presses somewhere else.
for (const menu of document.querySelectorAll(".menu")) {
    addEventListener("click", ({ target }) => { if (!menu.contains(target)) menu.open = false; });
    menu.addEventListener("keydown", ({ key }) => {
        if (key !== "Escape") return;
        menu.open = false;
        menu.querySelector("summary").focus();
    });
}
