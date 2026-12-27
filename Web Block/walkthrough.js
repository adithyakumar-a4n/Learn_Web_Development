// The walkthrough. It uses course.js and model.js. The text of every step is in walkthrough.html.
// This file decides what the model shows in each step.

const walk = document.querySelector(".walk");
const world = document.querySelector(".world");
const story = [...document.querySelectorAll(".story > li")];
const opening = document.querySelector(".opening");
const place = document.querySelector(".place");
const play = document.querySelector("#play");
const next = document.querySelector("#next");
const back = document.querySelector("#back");
const card = document.querySelector(".card");
const panelText = document.querySelector(".panel-text");
const LAST = story.length;
const practice = document.querySelector(".practice");
const controls = document.querySelector(".panel .controls");
const exercises = {}; // filled in practice.js

const there = ["laptop", "wifi", "a", "b", "c", "d", "server"];
const shortcut = ["laptop", "wifi", "a", "e", "d", "server"];
const toDns = ["laptop", "wifi", "a", "dns"];
const reversed = (route) => [...route].reverse();

// The model at night. Your desk, the internet and the data centre stand side by side.
// The internet stands a little behind the others, so the three form a wide arc.
// Your desk and the data centre are turned a little towards it.
// The DNS server and the hacker have a platform of their own.
const scene = {
    night: true,
    zoomable: true,
    boards: [[-9.4, -1.2, 3.9], [0, -4, 4.6], [9.2, -1.2, 3.6], [-6, -6.9, 1.75], [4.9, 4.7, 1.85, "danger"]],
    city: [0, -4, 4.6],
    square: [-2.7, -4.5, 2.7, -0.6], // no houses between the routers
    things: {
        laptop: { kind: "laptop", at: [-8.78, -1.91], turn: 0.3, dark: true, label: "Your browser", about: "laptop" },
        wifi: { kind: "beacon", at: [-6.11, -0.7], label: "Wi-Fi", about: "wifi" },
        cup: { kind: "cup", at: [-8.6, 1.35] },
        jar: { kind: "jar", at: [-11.9, -2.1], turn: 0.3, scale: 0.85, label: "Cookies", about: "jar" },
        store: { kind: "store", at: [-11.45, 0.8], turn: 0.3, label: "Cache", about: "store" },
        // Seven routers. Your messages come in at A and leave at D.
        a: { kind: "node", at: [-3.4, -2.6], scale: 1.2, label: "Router A", short: "A", about: "router" },
        b: { kind: "node", at: [-1.35, -0.7], scale: 1.2, label: "Router B", short: "B", about: "router" },
        c: { kind: "node", at: [1.35, -0.7], scale: 1.2, label: "Router C", short: "C", about: "router" },
        d: { kind: "node", at: [3.4, -2.6], scale: 1.2, label: "Router D", short: "D", about: "router" },
        e: { kind: "node", at: [0, -2.6], scale: 1.2, label: "Router E", short: "E", about: "router" },
        f: { kind: "node", at: [-1.5, -4.35], scale: 1.2, label: "Router F", short: "F", about: "router" },
        g: { kind: "node", at: [1.5, -4.35], scale: 1.2, label: "Router G", short: "G", about: "router" },
        dns: { kind: "directory", at: [-6, -7], scale: 1.35, label: "DNS server", about: "dns", cards: [".com", ".org", ".example", ".in", ".net", ".edu"], columns: 3, open: 2 },
        server: { kind: "server", at: [9.50, -2.16], turn: -0.3, racks: 3, strips: true, label: "Web server", about: "server" },
        database: { kind: "database", at: [8.64, 0.62], turn: -0.3, strips: true, label: "Database", about: "database" },
        hacker: { kind: "laptop", at: [4.9, 4.7], dark: true, scale: 0.85, label: "Hacker", about: "hacker" },
    },
    links: ["laptop~wifi", "laptop-jar", "laptop-store", "wifi-a", "a-b", "b-c", "c-d", "a-e", "e-d", "a-f", "f-g", "g-d", "e-f", "c-e", "a-dns", "c!hacker", "d-server", "server-database"],
    view: { x: 0, y: 0.1, z: 0.35, wide: 27.2, high: 12.4, up: 0.78 },
    views: {
        laptop: { x: -8.5, y: 0.95, z: -1.3, wide: 4.6, high: 4.6, up: 0.34, turn: -0.2, side: 1 },
        desk: { x: -9.5, y: 0.5, z: -0.9, wide: 7.7, high: 6.3, up: 0.56, side: 1 },
        dns: { x: -6, y: 0.3, z: -3.7, wide: 9.6, high: 9, up: 0.72, side: 1 },
        network: { x: 0, y: 0.1, z: -3.3, wide: 9, high: 8.2, up: 0.8, side: 1 },
        hacker: { x: 3.2, y: 0.6, z: 2.6, wide: 6.6, high: 6.6, up: 0.72, side: 1 },
        servers: { x: 9.2, y: 0.75, z: -1.1, wide: 5.6, high: 5.6, up: 0.52, turn: 0.25, side: 1 },
    },
};
// The same places in the flat picture, for devices without 3D
const flatPlaces = {
    laptop: [262, 290], wifi: [345, 330], a: [432, 255], b: [500, 340], c: [610, 340], d: [682, 255], e: [556, 255], f: [500, 178], g: [612, 178],
    dns: [455, 110], server: [852, 235], database: [852, 385],
    jar: [100, 455], store: [205, 455], hacker: [565, 470],
};
const flat = createMessenger(world, document.querySelector("#movers"), flatPlaces);
let model = null;
const send = (...message) => (model ?? flat).send(...message);

const steps = [
    { screen: "blank", say: "Your desk, the internet, a data centre and a hacker", run: search },
    { view: "laptop", busy: ["laptop"], say: "You type an address", run: () => type("cafe.example/menu") },
    { view: "desk", screen: "cache", busy: ["laptop", "store"], say: "The browser looks for a saved copy. There is none." },
    { view: "dns", busy: ["dns"], say: "The browser asks the DNS server: what is the number of cafe.example?", run: () => send("cafe.example?", toDns, { time: 2400 }) },
    { view: "dns", busy: ["laptop"], say: "The DNS server answers: 203.0.113.10", run: () => send("203.0.113.10", reversed(toDns), { color: ANSWER, time: 2400 }) },
    { busy: ["laptop", "server"], say: "1 of 3: Your computer asks: are you there?", run: () => {
        say("2 of 3: The server answers: yes, are you ready?", 1800);
        say("3 of 3: Your computer confirms. They are connected.", 3600);
        send("Hello?", there, { time: 1700, leave: true });
        send("Hello! Ready?", reversed(there), { color: ANSWER, time: 1700, delay: 1800, leave: true });
        send("Ready!", there, { time: 1700, delay: 3600 });
    } },
    { secure: true, busy: ["server"], say: "1 of 2: Your browser asks the server to prove who it is", run: () => {
        spy("waiting");
        say("2 of 2: The server sends its certificate. From now on, messages are secret.", 2000);
        send("Who are you?", there, { open: true, time: 1900, leave: true });
        send("My certificate", reversed(there), { open: true, color: ANSWER, time: 1900, delay: 2000 });
    } },
    { view: "network", secure: true, busy: ["a"], run() { traffic = { ...freeTraffic }; travel(true); } },
    { view: "hacker", busy: ["c", "hacker"], run: () => attacks[document.querySelector("[name=attack]:checked").value]() },
    { view: "servers", secure: true, busy: ["server", "database"], say: "1 of 2: The server asks its database for the drinks", run: () => {
        say("2 of 2: The database answers, and the server builds the page", 1900);
        send("Which drinks?", ["server", "database"], { open: true, time: 1500, leave: true });
        send("Latte, ₹160", ["database", "server"], { open: true, color: ANSWER, time: 1500, delay: 1900 });
    } },
    { secure: true, busy: ["laptop"], say: "The page travels in four packets. Watch packet 3.", run: sendPackets },
    { secure: true, screen: "plain", busy: ["laptop", "jar"], say: "1 of 2: With the page, the server sends a cookie: k7x2", run: () => {
        send("Cookie: k7x2", reversed(there), { color: ANSWER, time: 2800, leave: true });
        soon(() => look("desk", "2 of 2: The browser puts it into the cookie jar"), 2900);
        send("k7x2", ["laptop", "jar"], { open: true, color: ANSWER, time: 1100, delay: 3500, leave: true });
        soon(() => keep("cookie"), 4500);
    } },
    { screen: "plain", secure: true, busy: ["laptop", "server"], say: "1 of 2: The browser asks for the CSS and the picture", run: () => {
        say("2 of 2: The server sends both files", 2500);
        send("style.css", there, { time: 2000, leave: true });
        send("latte.jpg", shortcut, { time: 2000, delay: 500, leave: true });
        send("style.css", reversed(there), { color: ANSWER, time: 2000, delay: 2500, end: [-40, 60] });
        send("latte.jpg", reversed(shortcut), { color: ANSWER, time: 2000, delay: 3000, end: [-40, -10] });
    } },
    { view: "laptop", screen: "tree", secure: true, busy: ["laptop"], say: "The browser turns the files into a page", run: build },
    { view: "desk", screen: "photo", secure: true, busy: ["laptop", "store"], say: "The browser saves the CSS and the picture for next time", run: () => {
        send("style.css", ["laptop", "store"], { open: true, time: 1200, delay: 700, leave: true });
        send("latte.jpg", ["laptop", "store"], { open: true, time: 1200, delay: 1700, leave: true });
        soon(() => keep("files"), 2800);
    } },
    { view: "desk", secure: true, busy: ["laptop", "jar", "store"], say: "1 of 4: Half an hour later. The browser takes out your cookie.", run: () => {
        send("k7x2", ["jar", "laptop"], { open: true, time: 1200, delay: 500, leave: true });
        soon(() => look("", "2 of 4: Your request carries the cookie"), 1900);
        send("GET /menu + k7x2", there, { time: 2600, delay: 2300, leave: true });
        say("3 of 4: The server recognises you and sends the page", 5000);
        send("Welcome back!", reversed(there), { color: ANSWER, time: 2600, delay: 5000, leave: true });
        soon(() => { screenNow = "plain"; refresh(); look("desk", "4 of 4: The CSS and the picture come from the cache"); }, 7700);
        send("style.css", ["store", "laptop"], { open: true, color: ANSWER, time: 1000, delay: 8300, leave: true });
        send("latte.jpg", ["store", "laptop"], { open: true, color: ANSWER, time: 1000, delay: 8900, leave: true });
        soon(() => { screenNow = "welcome"; refresh(); }, 9900);
    } },
    { screen: "welcome", secure: true, busy: ["laptop"], say: "The whole trip is finished. The menu is on your screen." },
];

let current = 0;
let playing = false;
let timers = [];
let screenNow = "blank";
let address = "";
let secureNow = false;
let spyNow = null;
let viewNow = "";
let busyNow = [];
let brokenNow = [];
let cutNow = [];
let notesNow = {}; // what the routers say: { a: "to B" }
let signsNow = {}; // the times on the cables
let problem = {}; // the title and the note of an error page
let practising = null; // the name of the open exercise, see practice.js

// What the hacker sees
const GOOD = "#ffe08a";
const NOISE = "#a78388";
const spyScreens = {
    nothing: { title: "Listening to router C", lines: [["Nothing comes by."], ["The messages take", NOISE], ["another way.", NOISE]] },
    waiting: { title: "Listening to router C", lines: [["Waiting for messages ..."]] },
    noise: { title: "Message caught", lines: [["To: 203.0.113.10"], ["8f 1c a9 04 7e d2 55 b0", NOISE], ["3a 91 c4 6f 18 e7 02 bd", NOISE], ["d9 40 77 ab 5e 13 f6 88", NOISE], ["Cannot read it.", "#fff"]] },
    page: { title: "Message caught", lines: [["To: 203.0.113.10"], ["GET /menu", GOOD], ["Host: cafe.example", GOOD]] },
    password: { title: "2 messages caught", lines: [["To: 203.0.113.10"], ["GET /menu", GOOD], ["Host: cafe.example", GOOD], ["POST /login", GOOD], ["name=me", GOOD], ["password=tea123", "#ff8a7d"]] },
    fake: { title: "Pretending to be the café", lines: [["I am cafe.example"], ["Certificate: homemade", GOOD], ["Waiting for a victim ..."]] },
    stolen: { title: "My false café", lines: [["POST /login", GOOD], ["name=me", GOOD], ["password=tea123", "#ff8a7d"], ["HTTPS: yes, with me!", "#fff"]] },
    refused: { title: "Pretending to be the café", lines: [["I am cafe.example"], ["Certificate: homemade", GOOD], ["Browser: not trusted!", "#ff8a7d"], ["Nothing received.", "#fff"]] },
};
// At the start, the hacker tries one router after another, line by line.
const tries = [["Router A: locked", NOISE], ["Router B: locked", NOISE], ["Router C: password 1234", GOOD], ["I am in.", "#ff8a7d"]];
tries.forEach((_, i) => { spyScreens[`search${i + 1}`] = { title: "Looking for a way in", lines: tries.slice(0, i + 1) }; });
function search() {
    spyScreens.search0 = { title: "Looking for a way in", lines: [["Trying router A ..."]] };
    spy("search0");
    tries.forEach((_, i) => later(() => spy(`search${i + 1}`), 1800 + i * 1500));
}
// Before the first secret message passes router C, there is nothing to catch.
const usualSpy = () => (practising || (current > 2 && current < 9) ? "waiting" : current < 3 ? "search4" : "noise");
const spy = (name) => { spyNow = name; refresh(); };

const later = (action, time) => timers.push(setTimeout(action, calm ? 0 : time));
// In step with the messages, which also use PACE
const soon = (action, time) => later(action, time * PACE);
// A line on the picture that says what happens at this moment
const caption = document.querySelector(".caption");
const say = (words, time = 0) => (time ? soon(() => say(words), time) : (caption.textContent = words));
// Look at another part of the model in the middle of a step.
// If the reader has moved or zoomed the picture, the camera stays where it is.
const look = (view, words) => { if (!model?.isMoved()) model?.setView(view); say(words); };
// What the browser has kept on your computer
let kept = {};
const keep = (what) => { kept[what] = true; refresh(); };

// Show the present state in the model, or in the flat picture.
function refresh() {
    model?.set({
        busy: busyNow,
        broken: brokenNow,
        cut: cutNow,
        notes: notesNow,
        signs: signsNow,
        named: Boolean(practising) || current === 7,
        secure: secureNow,
        hidden: [kept.cookie ? "" : "jar.inside", kept.files ? "" : "store.inside"],
        screens: {
            laptop: { address, secure: secureNow && !["warning", "problem"].includes(screenNow), body: screenNow, ...problem },
            hacker: { kind: "spy", ...spyScreens[spyNow ?? usualSpy()] },
        },
    });
    world.dataset.screen = { blank: "type", cache: "type", welcome: "photo", broken: "problem", letter: "problem", login: "problem" }[screenNow] ?? screenNow;
    document.querySelector("#problem").textContent = { broken: "500", letter: "New email", login: "Log in" }[screenNow] ?? problem.title ?? "";
    for (const thing of world.querySelectorAll(".thing")) {
        thing.classList.toggle("busy", busyNow.includes(thing.dataset.name));
        thing.classList.toggle("broken", brokenNow.includes(thing.dataset.name));
    }
    world.classList.toggle("secure", secureNow);
    for (const mark of world.querySelectorAll("[data-cable]")) mark.classList.toggle("on", cutNow.includes(mark.dataset.cable));
    world.classList.toggle("has-cookie", Boolean(kept.cookie));
    world.classList.toggle("has-files", Boolean(kept.files));
    document.querySelector("#address").textContent = address;
}

// ---- Step 7: the routers look for the quickest way from A to D. The reader slows down or cuts cables.
const cableTimes = { "a-b": 4, "b-c": 4, "c-d": 4, "a-e": 8, "e-d": 8, "a-f": 6, "f-g": 6, "g-d": 6, "e-f": 5, "c-e": 5 };
const BUSY = 20; // a busy cable takes this much longer
const after = { free: "busy", busy: "cut", cut: "free" };
const freeTraffic = Object.fromEntries(Object.keys(cableTimes).map((cable) => [cable, "free"]));
let traffic = { ...freeTraffic };
const cableButtons = document.querySelector("#cables");
const table = document.querySelector("#table");
const timeOf = (cable) => (traffic[cable] === "cut" ? Infinity : cableTimes[cable] + (traffic[cable] === "busy" ? BUSY : 0));
const signOf = (cable) => (traffic[cable] === "cut" ? "cut" : `${timeOf(cable)} ms`);

// The cables of a router that still work, and where they lead
const neighbours = (router) => Object.keys(cableTimes).filter((cable) => cable.split("-").includes(router) && timeOf(cable) < Infinity)
    .map((cable) => ({ to: cable.split("-").find((name) => name !== router), time: timeOf(cable) }));
// Tries every way to router D that visits no router twice, and keeps the quickest one.
function quickest(router, visited = []) {
    if (router === "d") return { time: 0, route: ["d"] };
    let best = { time: Infinity, route: [] };
    for (const { to, time } of neighbours(router)) {
        if (visited.includes(to)) continue;
        const rest = quickest(to, [...visited, router]);
        if (time + rest.time < best.time) best = { time: time + rest.time, route: [router, ...rest.route] };
    }
    return best;
}
// Writes the present times on the buttons of a card.
function showCables(list) {
    for (const button of list.querySelectorAll("button")) {
        const [from, to] = button.value.toUpperCase().split("-");
        button.textContent = `${from}\u2013${to} ${traffic[button.value] === "cut" ? "cut" : timeOf(button.value)}`;
        button.setAttribute("aria-label", `Cable ${from} to ${to}: ${signOf(button.value)}${traffic[button.value] === "busy" ? ", busy" : ""}`);
        button.className = traffic[button.value];
    }
}
function travel(first) {
    const best = quickest("a");
    const ways = ["b", "e", "f"].map((name) => ({ name: name.toUpperCase(), time: timeOf(`a-${name}`) + quickest(name, ["a"]).time }));
    const words = (time) => (time === Infinity ? "no way" : `${time} ms`);
    cutNow = Object.keys(traffic).filter((cable) => traffic[cable] === "cut");
    signsNow = Object.fromEntries(Object.keys(traffic).map((cable) => [cable, { text: signOf(cable), kind: traffic[cable] }]));
    showCables(cableButtons);
    const chosen = best.route[1]?.toUpperCase();
    table.textContent = `Router A's table: ways to D\n${ways.map(({ name, time }) => `next ${name}  ${words(time).padEnd(8)}${name === chosen ? "chosen" : ""}`.trimEnd()).join("\n")}`;
    notesNow = {};
    busyNow = ["a"];
    spyNow = null;
    refresh();
    const label = "To 203.0.113.10";
    let time = 0;
    if (first) {
        say("Your request arrives at router A");
        send(label, ["laptop", "wifi", "a"], { time: 1700, leave: true });
        time = 1700;
    }
    const tell = (router, note, line) => soon(() => { notesNow = { ...notesNow, [router]: note }; busyNow = [router]; refresh(); say(line); }, time);
    if (!chosen) {
        tell("a", "no way!", "Router A finds no way to D. It throws the request away and reports the problem.");
        return send("No way", ["a", "wifi", "laptop"], { color: LOST, time: 1800, delay: time + 1500, leave: true });
    }
    best.route.forEach((router, i) => {
        const to = best.route[i + 1] ?? "server";
        const next = to.toUpperCase();
        if (i === 0) tell(router, `to ${next}`, `Router A compares: ${ways.map((way) => `${way.name} ${words(way.time)}`).join(", ")}. It chooses ${next}.`);
        else if (to === "server") tell(router, "to the café", "Router D knows the café's network and passes the request on");
        else tell(router, `to ${next}`, `Router ${router.toUpperCase()} looks in its own table. The quickest way goes to ${next}.`);
        // The hacker gets a copy of everything that passes router C.
        if (router === "c") soon(() => spy("noise"), time + 500);
        time += i === 0 ? 2000 : 700;
        send(label, [router, to], { time: 950, delay: time, leave: true });
        time += 950;
    });
    soon(() => { busyNow = ["server"]; if (!best.route.includes("c")) spyNow = "nothing"; refresh(); say(`Arrived by ${best.route.join(", ").toUpperCase()}.${practising ? "" : " Now slow down or cut a cable."}`); }, time);
}
function changeCable(cable) {
    if (practising) return exercises[practising].cable?.(cable);
    if (current !== 7) return;
    traffic[cable] = after[traffic[cable]];
    setPlaying(false);
    clearMessages();
    travel(false);
}
cableButtons.addEventListener("click", (event) => { if (event.target.value) changeCable(event.target.value); });

// The hacker taps the router in the middle. The reader chooses what happens.
const attacks = {
    http() {
        secureNow = false;
        spy("waiting");
        say("Without HTTPS: your request passes router C, which is tapped");
        send("GET /menu", ["a", "b", "c", "d"], { color: LOST, time: 2600, delay: 600, leave: true });
        send("GET /menu", ["c", "hacker"], { color: LOST, time: 1000, delay: 1900, leave: true });
        soon(() => { spy("page"); say("The hacker reads everything. Now you log in."); }, 2900);
        send("password=tea123", ["a", "b", "c", "d"], { color: LOST, time: 2600, delay: 4000, leave: true });
        send("password=tea123", ["c", "hacker"], { color: LOST, time: 1000, delay: 5300, leave: true });
        soon(() => { spy("password"); say("The hacker has your password."); }, 6300);
    },
    https() {
        secureNow = true;
        spy("waiting");
        say("With HTTPS: the same request passes router C again");
        send("••••••", ["a", "b", "c", "d"], { time: 2600, delay: 600, leave: true });
        send("••••••", ["c", "hacker"], { time: 1000, delay: 1900, leave: true });
        soon(() => { spy("noise"); say("The hacker gets a copy, but only sees noise."); }, 2900);
    },
    fake() {
        secureNow = false;
        spy("fake");
        say("1 of 2: The hacker answers in place of the café, with a homemade certificate");
        send("I am cafe.example", ["hacker", "c", "b", "a", "wifi", "laptop"], { color: LOST, time: 3600, delay: 1500, leave: true });
        soon(() => look("", "1 of 2: The false certificate travels to your browser"), 1300);
        soon(() => { screenNow = "warning"; spy("refused"); look("laptop", "2 of 2: Your browser checks the certificate and stops you. Nothing was sent."); }, 5200);
    },
};
for (const choice of document.querySelectorAll("[name=attack]")) {
    choice.addEventListener("change", () => { setPlaying(false); show(current); });
}

function type(words) {
    if (calm) return;
    address = "";
    refresh();
    [...words].forEach((letter, i) => later(() => { address += letter; refresh(); }, 900 + i * 90));
}

// Packet 3 gets lost. The reader sends it again.
const packets = document.querySelector("#packets");
const resend = document.querySelector("#resend");
const report = (third, end) => {
    packets.textContent = `Packet 1   arrived\nPacket 2   arrived\nPacket 3   ${third}\nPacket 4   arrived\n${end}`;
};
function sendPackets() {
    const home = reversed(there);
    resend.disabled = false;
    report("missing", "The page is not complete yet.");
    send("1", home, { color: ANSWER, time: 2600, end: [-60, 0] });
    send("2", reversed(shortcut), { color: ANSWER, time: 2600, delay: 450, end: [-20, 0] });
    send("3 lost", ["server", "d", "c"], { color: LOST, time: 1500, delay: 900 });
    send("4", home, { color: ANSWER, time: 2600, delay: 1350, end: [60, 0] });
    soon(() => { if (!resend.disabled) say("Packet 3 is lost. Your computer notices the gap."); }, 2600);
    if (playing) soon(repair, 5200);
}
function repair() {
    resend.disabled = true;
    say("The server sends packet 3 again. Now the page is complete.");
    report("sent again, arrived", "In the right order: HTTP/1.1 200 OK");
    send("3", reversed(shortcut), { color: ANSWER, time: 2400, end: [20, 0] });
}
resend.addEventListener("click", () => { repair(); next.focus({ preventScroll: true }); });

// Shows how the page grows. The reader can also choose a stage.
const stages = document.querySelector("#stages");
function build() {
    ["tree", "plain", "styled", "photo"].forEach((stage, i) => later(() => setStage(stage), i * 1900));
}
function setStage(stage) {
    stages.querySelector(`[value=${stage}]`).checked = true;
    screenNow = stage;
    refresh();
}
stages.addEventListener("change", (event) => {
    stopTimers();
    setPlaying(false);
    setStage(event.target.value);
});

function stopTimers() {
    timers.forEach(clearTimeout);
    timers = [];
}

// What?, Why? and How? are tabs, so the text stays small.
const NAMES = ["What?", "Why?", "How?"];
const tabs = story.map((item) => {
    const parts = [...item.querySelectorAll("h3")].map((title) => {
        const part = make("div", { className: "part" });
        title.before(part);
        while (part.nextSibling && (part.nextSibling === title || part.nextSibling.nodeName !== "H3")) part.append(part.nextSibling);
        return part;
    });
    const buttons = parts.map((_, i) => make("button", { type: "button", textContent: NAMES[i], onclick: () => { setPlaying(false); open(i); } }));
    const row = make("div", { className: "tabs" }, ...buttons);
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", "What do you want to know?");
    item.querySelector("h2").after(row);
    function open(chosen) {
        parts.forEach((part, i) => { part.hidden = i !== chosen; });
        buttons.forEach((button, i) => button.setAttribute("aria-pressed", i === chosen));
        panelText.scrollTop = 0;
    }
    return { open, parts };
});

// The reader can fold the text away and look at the model only.
const panel = document.querySelector(".panel");
const fold = document.querySelector("#fold");
fold.addEventListener("click", () => {
    const folded = panel.classList.toggle("folded");
    fold.textContent = folded ? "Show text" : "Hide text";
    fold.setAttribute("aria-expanded", !folded);
});
const unfold = () => { if (panel.classList.contains("folded")) fold.click(); };

// Step 0 is the opening.
const stops = [];
// Shows the opening, a step, an exercise or the explanation of a thing.
function arrange(explaining = false) {
    const inStory = !practising && !explaining;
    card.hidden = !explaining;
    opening.hidden = !inStory || current !== 0;
    place.hidden = fold.hidden = !inStory || current === 0;
    story.forEach((item, i) => { item.hidden = !inStory || i !== current - 1; });
    practice.hidden = !practising || explaining;
    controls.hidden = Boolean(practising);
}
// The address names the open step, so it can be shared, and it survives a refresh.
function setAddress(hash) {
    if (location.hash === hash) return;
    try {
        history.replaceState(null, "", hash || location.pathname + location.search);
    } catch { /* Some browsers do not allow this for local files. */ }
}
function clearMessages() {
    stopTimers();
    flat.clear();
    model?.clear();
    notesNow = {};
    signsNow = {};
}
function show(index) {
    current = index;
    practising = null;
    const step = steps[index];
    clearMessages();
    setAddress(index ? `#step-${index}` : "");
    panelText.scrollTop = 0;
    tabs[index - 1]?.open(0);
    if (index === 0) unfold();
    arrange();
    place.textContent = index ? `Step ${index} of ${LAST}` : "";
    stops.forEach((stop, i) => {
        stop.classList.toggle("past", i < index - 1);
        if (i === index - 1) stop.setAttribute("aria-current", "step");
        else stop.removeAttribute("aria-current");
    });

    busyNow = step.busy ?? [];
    brokenNow = cutNow = [];
    problem = {};
    viewNow = step.view;
    screenNow = step.screen ?? "blank";
    secureNow = Boolean(step.secure);
    address = index ? "cafe.example/menu" : "";
    spyNow = null;
    kept = { cookie: index > 11, files: index > 14 };
    refresh();
    model?.setView(step.view);
    if (step.say) say(step.say);
    if (index === 0 && model) say(matchMedia("(pointer: coarse)").matches ? "Drag to move. Pinch to zoom." : "Drag to move. Scroll or pinch to zoom.");
    step.run?.();

    back.disabled = index === 0;
    next.textContent = index ? story[index - 1].dataset.next : "Start";
    if (playing) waitForNext();
}

// When playing, leave enough time to read the step.
function waitForNext() {
    if (current === LAST) return setPlaying(false);
    if (current === 0) return later(() => show(1), 1200);
    // Read What?, Why? and How? one after another.
    let time = 0;
    const { parts, open } = tabs[current - 1];
    parts.forEach((part, i) => {
        if (i) timers.push(setTimeout(() => open(i), time));
        time += Math.max(4000, part.textContent.split(/\s+/).length * 270);
    });
    timers.push(setTimeout(() => show(current + 1), Math.max(9000, time)));
}
function setPlaying(value) {
    playing = value;
    play.textContent = value ? "Pause" : "Play";
}

const go = (index) => { setPlaying(false); show(index); };
next.addEventListener("click", () => go(current === LAST ? 0 : current + 1));
back.addEventListener("click", () => {
    go(current - 1);
    if (current === 0) next.focus();
});
play.addEventListener("click", () => {
    setPlaying(!playing);
    if (playing) show(current === LAST ? 0 : current);
    else stopTimers();
});
addEventListener("keydown", (event) => {
    if (event.target.closest?.("input, a, summary") || event.altKey || event.ctrlKey || event.metaKey) return;
    if (more.open) return;
    if (event.key === "+" || event.key === "=") model?.zoomBy(1.35);
    if (event.key === "-") model?.zoomBy(1 / 1.35);
    if (event.key === "0") reset();
    const way = { ArrowLeft: [90, 0], ArrowRight: [-90, 0], ArrowUp: [0, 90], ArrowDown: [0, -90] }[event.key];
    if (event.shiftKey && way) {
        event.preventDefault();
        return model?.panBy(...way, true);
    }
    if (practising) return;
    if (event.key === "ArrowRight" && current < LAST) go(current + 1);
    if (event.key === "ArrowLeft" && current > 0) go(current - 1);
});

const reset = () => model?.setView(viewNow);
document.querySelector("#reset").addEventListener("click", reset);
document.querySelector("#closer").addEventListener("click", () => model.zoomBy(1.35));
document.querySelector("#farther").addEventListener("click", () => model.zoomBy(1 / 1.35));

// The explanations below the walkthrough open in a window of their own, so the page does not scroll.
const more = make("dialog", { className: "more" });
more.setAttribute("aria-label", "More about the walkthrough");
const closeMore = make("button", { type: "button", textContent: "Close", onclick: () => more.close() });
more.append(closeMore, document.querySelector(".below"));
document.querySelector(".walk").append(more);
more.addEventListener("click", (event) => { if (event.target === more) more.close(); });
document.querySelector("#more").addEventListener("click", () => {
    setPlaying(false);
    if (!practising) stopTimers();
    more.showModal();
});

// The route: four parts with their steps
for (const part of document.querySelectorAll(".route > ol > li")) {
    part.style.flexGrow = part.dataset.to - part.dataset.from + 1;
    for (let i = Number(part.dataset.from); i <= Number(part.dataset.to); i += 1) {
        const title = story[i - 1].querySelector("h2").textContent;
        const stop = make("button", { type: "button", textContent: i, title });
        stop.setAttribute("aria-label", `Step ${i}: ${title}`);
        stop.addEventListener("click", () => go(i));
        stops.push(stop);
        part.querySelector("ol").append(make("li", {}, stop));
    }
}

// Things in the picture explain themselves.
let opened = null;
function explain(name, source) {
    // In some exercises, a click on a thing is an answer.
    if (exercises[practising]?.pick) return exercises[practising].pick(name);
    setPlaying(false);
    stopTimers();
    opened = source;
    unfold();
    card.querySelector("div").innerHTML = document.querySelector(`#about-${name}`).innerHTML;
    arrange(true);
    panelText.scrollTop = 0;
    card.querySelector("button").focus({ preventScroll: true });
}
function closeCard() {
    arrange();
    opened?.focus({ preventScroll: true });
    // On small windows, the name of the thing can be hidden.
    if (document.activeElement !== opened) (practising ? practice.querySelector("h2") : next).focus({ preventScroll: true });
}
card.querySelector("button").addEventListener("click", closeCard);
card.addEventListener("keydown", (event) => { if (event.key === "Escape") closeCard(); });
for (const thing of world.querySelectorAll(".thing")) {
    const open = () => explain(thing.dataset.about, thing);
    thing.setAttribute("tabindex", "0");
    thing.setAttribute("role", "button");
    thing.addEventListener("click", open);
    thing.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        open();
    });
}

for (const part of document.querySelectorAll("[data-needs-script]")) part.hidden = false;
const stage = document.querySelector(".stage");
try {
    stage.classList.add("live");
    model = createModel(stage, scene, { onSelect: explain, onCable: changeCable, avoid: [panel, caption, document.querySelector(".tools"), document.querySelector(".walk-bar")] });
    // On wide windows, the text lies on the picture. On small ones, it stands below it.
    const wide = matchMedia("(min-width: 64.01rem)");
    const bar = document.querySelector(".walk-bar");
    const cover = () => (wide.matches ? model.setCover(panel.offsetLeft + panel.offsetWidth, bar.offsetHeight) : model.setCover(0, 0));
    addEventListener("resize", cover);
    cover();
} catch (error) {
    stage.classList.remove("live");
    keepLabelsReadable(world, flat.refit);
    console.info("The 3D model is not available:", error.message);
}
