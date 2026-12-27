// The exercises of the walkthrough: break it, cut the paths, spot the false email, quick check and compare both visits.
// It uses the scene and the tools of walkthrough.js. At the end, it opens the step or the exercise from the address.

const shuffle = (list) => list.map((item) => [Math.random(), item]).sort(([a], [b]) => a - b).map(([, item]) => item);
const find = (selector) => practice.querySelector(selector);

// Prepares the model for a moment of an exercise.
function stageFor({ view = "", busy = [], broken = [], cut = [], screen = "blank", at = "cafe.example/menu", secure = true, error = {}, cookie = false, files = false, spying = null } = {}) {
    clearMessages();
    [busyNow, brokenNow, cutNow, screenNow, address, secureNow, problem, spyNow, viewNow] = [busy, broken, cut, screen, at, secure, error, spying, view];
    kept = { cookie, files };
    refresh();
    model?.setView(view);
}
// Writes the text of an exercise into the card.
function write(title, html, links = '<a href="#practice">All exercises</a>') {
    practice.innerHTML = `<p class="place">Practice</p><h2 tabindex="-1">${title}</h2>${html}<p class="practice-links">${links}</p>`;
    panelText.scrollTop = 0;
}
function answer(good, html) {
    const result = find(".result");
    result.className = `result ${good === null ? "" : good ? "right" : "wrong"}`;
    result.innerHTML = html;
    result.scrollIntoView({ block: "nearest" });
}
function addButton(text, action) {
    const button = make("button", { type: "button", className: "main", textContent: text, onclick: action });
    find(".result").append(make("p", {}, button));
    button.focus({ preventScroll: true });
    button.scrollIntoView({ block: "nearest" });
}
const picks = (names) => `<div class="picks">${Object.entries(names).map(([key, name]) => `<button type="button" data-pick="${key}">${name}</button>`).join("")}</div>`;
practice.addEventListener("click", (event) => {
    const key = event.target.dataset?.pick;
    if (key) exercises[practising].choose(key);
});

exercises.practice = {
    open() {
        stageFor({ screen: "welcome", cookie: true, files: true });
        say("Choose an exercise");
        write("Now it is your turn", `<ul class="menu-list">
            <li><a href="#break"><strong>Break it</strong><span>Stop a part, or find out which one failed.</span></a></li>
            <li><a href="#paths"><strong>Cut the paths</strong><span>Cut and repair cables. Where does the message go?</span></a></li>
            <li><a href="#email"><strong>Spot the false email</strong><span>Which links belong to the real café?</span></a></li>
            <li><a href="#check"><strong>Quick check</strong><span>Five questions. The answers are in the picture.</span></a></li>
            <li><a href="#compare"><strong>Compare both visits</strong><span>See how much a cookie and a cache save.</span></a></li></ul>`, '<a href="#step-1">Back to step 1</a>');
    },
};

// ---- Break it
// title and note: the page that the browser shows. clue: how to recognise the fault. why: what happened.
const faults = {
    wifi: {
        name: "Wi-Fi", broken: ["wifi"], title: "No internet", note: "Your computer is offline.",
        clue: "Without Wi-Fi, the browser says that there is no internet.",
        why: "Your computer reaches nothing outside your home, so every site fails, not only this one.",
        run: () => send("cafe.example?", ["laptop", "wifi"], { color: LOST, time: 1400 }), wait: 1700,
    },
    dns: {
        name: "DNS server", broken: ["dns"], title: "Site not found", note: "No address for cafe.example.",
        clue: "Without DNS, the browser says that it cannot find the site.",
        why: "Nobody can tell the browser the IP address. The café works, but the browser does not know where it is.",
        run: () => send("cafe.example?", toDns, { color: LOST, time: 2400 }), wait: 2800,
    },
    cable: {
        name: "Cable to the data centre", cut: ["d-server"], title: "Took too long", note: "cafe.example does not answer.",
        clue: "With a cut cable, no answer comes back, so the browser waits and then gives up.",
        why: "DNS gave the address, but the message is lost on the way. The browser cannot know why, so it waits for a while.",
        run: () => send("Hello?", ["laptop", "wifi", "a", "b", "c", "d"], { color: LOST, time: 2600 }), wait: 4200,
    },
    server: {
        name: "Web server program", broken: ["server"], title: "Connection refused", note: "cafe.example said no at once.",
        clue: "When only the program has stopped, its computer still answers: the connection is refused.",
        why: "The computer in the data centre is on, but the program that answers requests has stopped. The refusal comes back quickly.",
        run() {
            send("Hello?", there, { time: 1900, leave: true });
            send("Nobody here", reversed(there), { color: LOST, time: 1900, delay: 2000, leave: true });
        },
        wait: 4000,
    },
    database: {
        name: "Database", broken: ["database"], screen: "broken", title: "500", note: "Something went wrong.",
        clue: "Without its database, the server still answers, but only with an error page: 500.",
        why: "The server works, because it sent you this page. But it could not get the drinks from the database.",
        run() {
            send("GET /menu", there, { time: 1900, leave: true });
            send("Which drinks?", ["server", "database"], { open: true, color: LOST, time: 900, delay: 2000 });
            send("500", reversed(there), { color: LOST, time: 1900, delay: 3300, leave: true });
        },
        wait: 5300,
    },
    link: {
        name: "Cable from A to B", works: true, cut: ["a-b"], screen: "photo", title: "Menu", note: "Everything works.",
        why: "Router A notices that the cable is dead and sends your request to E instead. You see no error at all.",
        run() {
            send("GET /menu", ["laptop", "wifi", "a"], { time: 1100, leave: true });
            soon(() => { notesNow = { a: "to E" }; refresh(); say("Router A finds another way, through router E"); }, 1100);
            send("GET /menu", ["a", "e", "d", "server"], { time: 1700, delay: 2300, leave: true });
            send("The menu", reversed(shortcut), { color: ANSWER, time: 2200, delay: 4200, leave: true });
        },
        wait: 6500,
    },
    css: {
        name: "CSS file", busy: ["server"], screen: "plain", title: "Menu", note: "The text is there, but without colours and layout.",
        clue: "Without its CSS file, the page appears, but it has no colours and no layout.",
        why: "The HTML arrived, so the whole trip worked. Only <code>style.css</code> is missing on the server: 404.",
        run() {
            send("style.css?", there, { time: 1900, leave: true });
            send("404", reversed(there), { color: LOST, time: 1900, delay: 2000, leave: true });
        },
        wait: 4000,
    },
};
const faultNames = Object.fromEntries(Object.entries(faults).map(([key, { name }]) => [key, name]));
// In the search, every fault has an error page.
const hidden = Object.keys(faults).filter((key) => !faults[key].works);
const hiddenNames = Object.fromEntries(hidden.map((key) => [key, faultNames[key]]));
const errorOf = ({ screen, title, note }) => (screen ? {} : { title, note });
const says = ({ title, note }) => `The browser shows: <strong>${title}</strong>. ${note}`;
// The browser tries to open the menu, and fails.
function runFault(fault) {
    stageFor({ busy: ["laptop", ...(fault.busy ?? [])], broken: fault.broken, cut: fault.cut, secure: false, screen: fault === faults.css ? "plain" : "blank" });
    say(`Broken: ${fault.name}. The browser tries to open the menu.`);
    fault.run();
    soon(() => {
        screenNow = fault.screen ?? "problem";
        problem = errorOf(fault);
        refresh();
        look("laptop", `The browser shows: ${fault.title}`);
    }, fault.wait);
}
let hunt = null; // the faults that are left, and the score

exercises.break = {
    open() {
        hunt = null;
        stageFor({ secure: false });
        say("Everything works. What do you want to break?");
        write("Break it", `<p class="intro">Choose a part to break. The browser then tries to open the menu.</p>${picks(faultNames)}
            <div class="result" role="status"></div><button type="button" data-pick="hunt">Find a hidden fault</button>`);
    },
    // A click on a thing in the picture
    pick(name) {
        if (faults[name]) this.choose(name);
        else say("Choose one of the parts on the card.");
    },
    choose(key) {
        if (key === "hunt") return startHunt();
        if (hunt) return guess(key);
        const fault = faults[key];
        runFault(fault);
        find(".intro")?.remove();
        answer(fault.works, `<p><strong>${fault.name}:</strong> ${fault.why}</p><p>${says(fault)}</p>`);
    },
};
function startHunt() {
    hunt = { left: shuffle(hidden), first: 0, tries: 0 };
    nextFault();
}
function nextFault() {
    hunt.tries = 0;
    hunt.solved = false;
    const fault = faults[hunt.left[0]];
    const number = hidden.length - hunt.left.length + 1;
    stageFor({ view: "laptop", busy: ["laptop"], secure: false, screen: fault.screen ?? "problem", error: errorOf(fault) });
    say("Something is broken. Look at the browser.");
    write(`Find the fault: ${number} of ${hidden.length}`, `<p>${says(fault)}</p><p><strong>What is broken?</strong></p>${picks(hiddenNames)}<div class="result" role="status"></div>`,
        '<a href="#practice">All exercises</a>');
    find("h2").focus({ preventScroll: true });
}
function guess(key) {
    if (hunt.solved) return;
    hunt.tries += 1;
    if (key !== hunt.left[0]) return answer(false, `<p>Not this one. ${faults[key].clue} Look again.</p>`);
    const fault = faults[key];
    hunt.solved = true;
    hunt.first += hunt.tries === 1;
    hunt.left.shift();
    runFault(fault);
    find(".picks").remove();
    answer(true, `<p><strong>Right: ${fault.name}.</strong> ${fault.why}</p>`);
    if (hunt.left.length) return addButton("Next fault", nextFault);
    find(".result").append(make("p", { textContent: `You found all ${hidden.length} faults, ${hunt.first} at the first try.` }));
    addButton("Play again", startHunt);
}

// ---- Cut the paths: a click cuts a cable, another click repairs it, and every change can be undone.
const goals = [
    { text: "A hacker listens at router C. Make the request avoid it.", done: ({ route }) => route.length && !route.includes("c"),
        why: "The routers do not know about the hacker. They only take the quickest way that is left." },
    { text: "Send the request through routers F and G.", done: ({ route }) => route.includes("f") && route.includes("g"),
        why: "It is a slower way, so the routers only take it when the quicker ones are gone." },
    { text: "Stop the request completely. How few cuts do you need?", done: ({ route }) => !route.length,
        why: "Three separate ways lead from A to D, so it takes at least three cuts. That is why a net is hard to break." },
];
let cutting = null;

exercises.paths = {
    open() {
        cutting = { at: 0, past: [] };
        this.start();
    },
    start() {
        traffic = { ...freeTraffic };
        cutting.past = [];
        stageFor({ view: "network" });
        write(`Cut the paths: ${cutting.at + 1} of ${goals.length}`, `<p><strong>${goals[cutting.at].text}</strong></p>
            <p class="intro">Click a time in the picture, or a cable here, to cut it. Click again to repair it.</p>
            <div class="picks cables" role="group" aria-label="Cables between the routers">${Object.keys(cableTimes).map((cable) => `<button type="button" value="${cable}"></button>`).join("")}</div>
            <div class="picks"><button type="button" class="undo">Undo</button><button type="button" class="repair">Repair all</button></div>
            <div class="result" role="status"></div>`);
        find(".cables").addEventListener("click", ({ target }) => { if (target.value) this.cable(target.value); });
        find(".undo").addEventListener("click", () => this.undo());
        find(".repair").addEventListener("click", () => this.change({ ...freeTraffic }));
        this.update();
    },
    cable(cable) {
        this.change({ ...traffic, [cable]: traffic[cable] === "cut" ? "free" : "cut" });
    },
    change(next) {
        cutting.past.push(traffic);
        traffic = next;
        this.update();
    },
    undo() {
        if (!cutting.past.length) return;
        traffic = cutting.past.pop();
        this.update();
    },
    // Sends the request again and checks the goal.
    update() {
        clearMessages();
        travel(false);
        showCables(find(".cables"));
        const cuts = cutNow.length;
        find(".undo").disabled = !cutting.past.length;
        find(".repair").disabled = !cuts;
        const best = quickest("a");
        const way = best.route.length ? `The way is now <strong>${best.route.join(", ").toUpperCase()}</strong>: ${best.time} ms.` : "There is <strong>no way</strong> left.";
        const goal = goals[cutting.at];
        if (!goal.done(best)) return answer(null, `<p>${way}</p>`);
        const last = cutting.at === goals.length - 1;
        if (last && cuts > 3) return answer(false, `<p>${way} You used ${cuts} cuts, but fewer are enough. Undo or repair some, and try again.</p>`);
        answer(true, `<p><strong>Goal reached with ${cuts} ${cuts === 1 ? "cut" : "cuts"}.</strong> ${way}</p><p>${goal.why}</p>`);
        const result = find(".result");
        result.append(make("p", {}, make("button", { type: "button", className: "main", textContent: last ? "Start again" : "Next goal", onclick: () => {
            cutting.at = last ? 0 : cutting.at + 1;
            this.start();
            find("h2").focus({ preventScroll: true });
        } })));
        result.lastChild.scrollIntoView({ block: "nearest" });
    },
};
addEventListener("keydown", (event) => {
    if (practising !== "paths" || !(event.ctrlKey || event.metaKey) || event.shiftKey || event.key.toLowerCase() !== "z") return;
    event.preventDefault();
    exercises.paths.undo();
});

// ---- Spot the false email
const addresses = [
    ["cafe-example.test/login", false, "The name is <strong>cafe-example.test</strong>. It looks similar, but it is a different domain."],
    ["cafe.example/menu", true, "The name before the first <code>/</code> is <strong>cafe.example</strong>. The rest is only the path."],
    ["cafe.example.free-latte.test/login", false, "Read the end of the name: <strong>free-latte.test</strong>. Its owner can write anything in front of it."],
    ["shop.cafe.example/", true, "The name ends in <strong>cafe.example</strong>. Only the café can create names in front of its own domain."],
    ["gifts.test/cafe.example/login", false, "The name is <strong>gifts.test</strong>. After the first <code>/</code>, <code>cafe.example</code> is only a path."],
];
let mail = null;

exercises.email = {
    open() {
        mail = { at: 0, right: 0 };
        stageFor({ view: "laptop", busy: ["laptop", "hacker"], screen: "letter", secure: false });
        say("An email has arrived. Who sent it?");
        write("Spot the false email", `<p>The hacker cannot read HTTPS, so they try something else: an email that looks like it comes from the café.</p>
            <p>The real café is <strong>cafe.example</strong>. For five links, decide who owns them.</p><div class="result" role="status"></div>`);
        addButton("Show the first link", showLink);
    },
    choose(key) {
        const [, real, why] = addresses[mail.at];
        const good = (key === "real") === real;
        mail.right += good;
        find(".picks").remove();
        answer(good, `<p><strong>${good ? "Right" : "Not quite"}: this link is ${real ? "real" : "false"}.</strong> ${why}</p>`);
        mail.at += 1;
        addButton(mail.at < addresses.length ? "Next link" : "See the result", mail.at < addresses.length ? showLink : showRule);
    },
};
function showLink() {
    write(`Link ${mail.at + 1} of ${addresses.length}`, `<p class="link">https://${addresses[mail.at][0]}</p><p>Does it lead to the real café?</p>${picks({ real: "Real café", fake: "False address" })}<div class="result" role="status"></div>`);
    say("Read the name before the first /");
    find("h2").focus({ preventScroll: true });
}
function showRule() {
    write(`${mail.right} of ${addresses.length} links right`, `<p><strong>The rule:</strong> look at the name before the first <code>/</code>, and read its <em>end</em>. That is the domain, and it shows who owns the page.</p>
        <p>In doubt, do not use the link. Type the address yourself.</p><div class="result" role="status"></div>`);
    addButton("See what a click would do", showTheft);
}
function showTheft() {
    stageFor({ busy: ["laptop", "hacker"], screen: "login", at: "cafe-example.test/login", spying: "waiting" });
    say("You open the false page and log in");
    send("password=tea123", ["laptop", "wifi", "a", "b", "c", "hacker"], { time: 3400, delay: 700, leave: true });
    soon(() => { spy("stolen"); look("hacker", "The hacker has your password, in spite of HTTPS."); }, 4300);
    answer(false, "<p><strong>HTTPS was on.</strong> It kept the message secret on the way, but the way led to the hacker. HTTPS tells you <em>which</em> name you talk to, not if that name is honest.</p><p>A password manager helps: it does not fill in your password at a false address.</p>");
    find(".result").append(make("p", {}, make("button", { type: "button", textContent: "Try the links again", onclick: () => exercises.email.open() })));
}

// ---- Quick check: the answers are things in the picture. The number is the step that explains it.
const things = {
    dns: ["DNS server", "It knows IP addresses."], router: ["Router", "It chooses the next step on the way."], server: ["Web server", "It answers requests."],
    database: ["Database", "It stores the data of the café."], jar: ["Cookies", "It keeps small notes from websites."], store: ["Cache", "It keeps copies of files."],
    laptop: ["Your browser", "It asks for pages and draws them."], wifi: ["Wi-Fi", "It connects your home to the internet."], hacker: ["Hacker", "They try to read your messages."],
};
const questions = [
    ["Who tells your browser the IP address of <code>cafe.example</code>?", "dns", 3],
    ["Who chooses the next step on the way of your message?", "router", 7],
    ["Where does the server find the price of a latte?", "database", 9],
    ["Where does your browser keep <code>session=k7x2</code>?", "jar", 11],
    ["Where does the picture come from on your second visit?", "store", 15],
];
let quiz = null;

exercises.check = {
    open() {
        quiz = { at: 0, first: 0, tries: 0 };
        askQuestion();
    },
    pick(name) { this.choose(name); },
    choose(key) {
        const [, right, step] = questions[quiz.at] ?? [];
        if (!right || quiz.solved) return;
        quiz.tries += 1;
        if (key !== right) return answer(false, `<p><strong>Not the ${things[key][0]}.</strong> ${things[key][1]} Try again.</p>`);
        quiz.solved = true;
        quiz.first += quiz.tries === 1;
        busyNow = key === "router" ? ["a", "b", "c", "d", "e", "f", "g"] : [key];
        refresh();
        say(`Right: ${things[key][0]}`);
        find(".picks").remove();
        answer(true, `<p><strong>Right: ${things[key][0]}.</strong> ${things[key][1]} <a href="#step-${step}">See step ${step}</a></p>`);
        quiz.at += 1;
        if (quiz.at < questions.length) return addButton("Next question", askQuestion);
        find(".result").append(make("p", { textContent: `Finished: ${quiz.first} of ${questions.length} right at the first try.` }));
        addButton("Start again", () => exercises.check.open());
    },
};
function askQuestion() {
    quiz.tries = 0;
    quiz.solved = false;
    stageFor({ screen: "welcome", cookie: true, files: true });
    say("Click the answer in the picture");
    write(`Question ${quiz.at + 1} of ${questions.length}`, `<p><strong>${questions[quiz.at][0]}</strong></p><p>Click it in the picture, or choose a name:</p>
        ${picks(Object.fromEntries(Object.entries(things).map(([key, [name]]) => [key, name])))}<div class="result" role="status"></div>`);
    if (quiz.at) find("h2").focus({ preventScroll: true });
}

// ---- Compare both visits
// The times are examples in milliseconds. trip: to the server and back. load: to send the CSS and the picture.
const connections = { fast: { trip: 40, load: 20 }, slow: { trip: 300, load: 300 } };
const RACE = 9000; // how long the first visit takes here
let connection = "fast";
function tasksOf({ trip, load }) {
    return [
        ["Ask DNS", trip * 0.75, 0, "known"],
        ["Connect", trip, trip],
        ["Make it secret", trip, trip],
        ["Get the page", trip + 60, trip + 60],
        ["CSS and picture", trip + load, 5, "5, cache"],
    ];
}

exercises.compare = {
    open() {
        const tasks = tasksOf(connections[connection]);
        const totals = [1, 2].map((visit) => tasks.reduce((sum, task) => sum + task[visit], 0));
        stageFor({ screen: "blank", cookie: true, files: true, busy: ["laptop", "server"] });
        say("Orange: first visit. Green: second visit.");
        write("Compare both visits", `<p>Both visits start at the same moment. The second one has a cookie and a cache.</p>
            <div class="picks">${Object.keys(connections).map((key) => `<button type="button" data-pick="${key}" aria-pressed="${key === connection}">${key === "fast" ? "Fast" : "Slow"} connection</button>`).join("")}</div>
            <div class="race" aria-hidden="true"><div class="visit-one"><i></i></div><div class="visit-two"><i></i></div></div>
            <table><thead><tr><th scope="col">Milliseconds</th><th scope="col">First</th><th scope="col">Second</th></tr></thead><tbody>
            ${tasks.map(([name, first, second, words]) => `<tr><th scope="row">${name}</th><td>${first}</td><td>${words ?? second}</td></tr>`).join("")}
            <tr><th scope="row">Together</th><td>${totals[0]}</td><td>${totals[1]}</td></tr></tbody></table>
            <div class="result" role="status"></div>`);
        const scale = RACE / totals[0];
        [1, 2].forEach((visit) => {
            const long = totals[visit - 1] * scale;
            const bar = practice.querySelectorAll(".race i")[visit - 1];
            const full = `${totals[visit - 1] / totals[0] * 100}%`;
            bar.style.width = full;
            if (!calm) bar.animate([{ width: 0 }, { width: full }], { duration: long });
            const cells = practice.querySelectorAll(`tbody td:nth-child(${visit + 1})`);
            let start = 0;
            tasks.forEach((task, i) => {
                // The two visits take different ways, so that their messages do not cover each other.
                const way = visit === 1 ? there : shortcut;
                const time = task[visit] * scale;
                const options = { color: visit === 1 ? ANSWER : ASK, time: time / 2 / PACE, leave: true };
                const route = i === 0 ? toDns : way;
                if (time > 400) {
                    send(task[0], route, { ...options, delay: start / PACE });
                    send(task[0], reversed(route), { ...options, delay: (start + time / 2) / PACE });
                } else if (i === 4) send("From the cache", ["store", "laptop"], { ...options, open: true, time: 600, delay: start / PACE });
                start += time;
                later(() => cells[i].classList.add("done"), start);
            });
            later(() => cells[5].classList.add("done"), long);
        });
        later(() => {
            screenNow = "welcome";
            refresh();
            say("Both visits are finished");
            answer(true, `<p>The second visit needed <strong>${Math.round((1 - totals[1] / totals[0]) * 100)}% less time</strong>: no DNS question, and no waiting for the CSS and the picture.</p><p>These times are examples. Real ones differ from site to site.</p>`);
            find(".result").append(make("p", {}, make("button", { type: "button", textContent: "Run again", onclick: () => exercises.compare.open() })));
        }, RACE + 200);
    },
    choose(key) {
        connection = key;
        this.open();
        find(`[data-pick=${key}]`).focus({ preventScroll: true });
    },
};

// ---- The address decides what is open: #step-8, #practice, #break, #paths, #email, #check or #compare.
function openAddress() {
    const name = location.hash.slice(1);
    const step = Number(name.match(/^step-(\d+)$/)?.[1]);
    if (step >= 1 && step <= LAST) return go(step);
    if (!Object.hasOwn(exercises, name)) return name ? undefined : go(0);
    setPlaying(false);
    if (more.open) more.close();
    unfold();
    practising = name;
    for (const stop of stops) {
        stop.classList.remove("past");
        stop.removeAttribute("aria-current");
    }
    exercises[name].open();
    arrange();
    return true;
}
// Without these names, the browser does not scroll to a step. The script opens it.
for (const item of story) item.removeAttribute("id");
if (openAddress() === undefined && !practising && !current) show(0);
addEventListener("hashchange", () => { if (openAddress() && practising) find("h2").focus({ preventScroll: true }); });
document.documentElement.classList.remove("loading");
