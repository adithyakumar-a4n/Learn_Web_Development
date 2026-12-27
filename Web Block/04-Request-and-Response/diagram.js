const requests = { page: "GET /menu", missing: "GET /pizza", moved: "GET /old-menu", form: "POST /orders", broken: "GET /menu" };
const answers = { page: "200 OK", missing: "404 Not Found", moved: "301, now /menu", form: "201 Created", broken: "500 Error" };
const results = { page: "photo", missing: "missing", moved: "photo", form: "thanks", broken: "broken" };
const addresses = { page: "menu", missing: "pizza", moved: "old-menu", form: "orders", broken: "menu" };

createFlow("#journey", {
    model: {
        boards: [[-4, 0.1, 4.4, 4.4, "oak"], [0.6, 0.1, 4.8, 4.4, "city"], [5, 0.1, 4, 4.4, "stone"]],
        city: [0.6, 0.1, 4.8, 4.4],
        things: {
            you: { kind: "laptop", at: [-4, 0], label: "Browser" },
            server: { kind: "server", racks: 2, at: [5, -0.1], label: "Server" },
        },
        links: ["you-server"],
        view: { x: 0.3, y: 0.55, z: 0.1, wide: 13.4, high: 6, up: 0.6 },
        screens: (story, step) => ({
            you: {
                address: `cafe.example/${story === "moved" && step === 5 ? "menu" : addresses[story]}`,
                secure: true,
                body: step === 5 ? results[story] : "blank",
            },
        }),
    },
    places: { you: [155, 125], server: [490, 125] },
    moves: Object.fromEntries(Object.keys(requests).map((story) => [story, {
        2: (send) => send(requests[story], ["you", "server"], { time: 2400 }),
        4: (send) => send(answers[story], ["server", "you"], { color: ANSWER, time: 2400 }),
    }])),
});

// The café that answers requests written by hand (cafe-server.js)
createCafe({
    request: document.querySelector("#cafe-request"),
    sendButton: document.querySelector("#cafe-send"),
    presets: document.querySelector("#cafe-presets"),
    response: document.querySelector("#cafe-response"),
    page: document.querySelector("#cafe-page"),
});
