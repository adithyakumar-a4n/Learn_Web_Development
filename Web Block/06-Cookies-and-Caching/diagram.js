const there = ["you", "server"];
const home = ["server", "you"];

createFlow("#memory", {
    model: {
        boards: [[-2.6, 0.1, 8, 5.2, "oak"], [4.1, 0.1, 4.2, 5.2, "stone"]],
        things: {
            cookie: { kind: "jar", at: [-5.4, -0.9], label: "Cookies" },
            cache: { kind: "shelf", at: [-5.1, 1.3], label: "Cache" },
            you: { kind: "laptop", at: [-1.5, -0.1], label: "Your browser" },
            server: { kind: "server", racks: 2, at: [4.1, -0.6], label: "Server" },
            note: { kind: "note", at: [4.1, 1.7], words: "k7x2 = you" },
        },
        links: ["you-server", "you~cookie", "you~cache"],
        view: { x: -0.2, z: 0.2, y: 0.5, wide: 13.4, high: 6.6, up: 0.62 },
        show: { "cookie.inside": "login:3-5", "cache.inside": "files:2-5", note: "login:2-5" },
        screens: (story, step) => ({
            you: story === "login"
                ? { address: step < 4 ? "cafe.example/login" : "cafe.example/my-orders", secure: true, body: step < 4 ? "login" : step === 5 ? "orders" : "blank" }
                : { address: "cafe.example", secure: true, body: step === 1 || step === 4 ? "blank" : "logo" },
        }),
    },
    places: { you: [152, 110], server: [498, 110], cookie: [95, 205], cache: [265, 205] },
    moves: {
        login: {
            1: (send) => send("Name + password", there),
            3: (send) => send("Cookie k7x2", ["server", "you", "cookie"], { color: ANSWER, time: 2400, leave: true }),
            4: (send) => send("/my-orders + k7x2", there),
            5: (send) => send("Your orders", home, { color: ANSWER }),
        },
        files: {
            1: (send) => send("/logo.png", there),
            2: (send) => send("Logo, 40 KB", ["server", "you", "cache"], { color: ANSWER, time: 2400, leave: true }),
            3: (send) => send("Logo", ["cache", "you"], { color: ANSWER, time: 700 }),
            4: (send) => send("Still v1?", there),
            5: (send) => send("304", home, { color: ANSWER, time: 900 }),
        },
    },
});

// The small browser. A file stays fresh for one day.
const FILES = { "/style.css": 20, "/logo.png": 40 };
const PAGE = 5;
const store = document.querySelector("#browser-store");
const log = document.querySelector("#browser-log");
const copies = new Map(); // file name and the day on which it was checked
let today = 1;
let session = false;
let visits = ["Nothing yet"];

function showBrowser(note) {
    const saved = [...copies].map(([name, day]) => `  ${name}: ${today - day < 1 ? "fresh" : "too old"}`);
    store.textContent = [
        `Day ${today}`,
        `Cookies: ${session ? "session=k7x2" : "none"}`,
        `Cache:${saved.length ? `\n${saved.join("\n")}` : " empty"}`,
        "",
        note,
    ].join("\n");
    log.textContent = visits.join("\n");
}

const actions = {
    "Visit the café": () => {
        let total = PAGE;
        visits = [`GET /${session ? "  Cookie: session=k7x2" : ""}`, `  200  ${PAGE} KB`];
        for (const [name, size] of Object.entries(FILES)) {
            const day = copies.get(name);
            if (day === today) {
                visits.push(`${name}`, "  from the cache  0 KB");
            } else if (day) {
                visits.push(`GET ${name}  If-None-Match: "v1"`, "  304  0 KB");
                copies.set(name, today);
            } else {
                visits.push(`GET ${name}`, `  200  ${size} KB`);
                copies.set(name, today);
                total += size;
            }
        }
        visits.push("", `Loaded: ${total} KB`);
        return session ? "The café says: Welcome back!" : "The café says: Hello, stranger!";
    },
    "Log in": () => {
        session = true;
        visits = ["POST /login", "  200  Set-Cookie: session=k7x2"];
        return "You are logged in.";
    },
    "Delete cookies": () => { session = false; return "All cookies are gone."; },
    "Empty the cache": () => { copies.clear(); return "All saved files are gone."; },
    "Wait two days": () => { today += 2; return "Two days later."; },
};
for (const [name, run] of Object.entries(actions)) {
    const button = make("button", { type: "button", textContent: name });
    button.addEventListener("click", () => showBrowser(run()));
    document.querySelector("#browser-actions").append(button);
}
showBrowser("Choose an action.");
