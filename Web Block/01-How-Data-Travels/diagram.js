const reversed = (route) => [...route].reverse();
const over = ["you", "a", "b", "d", "friend"];
const under = ["you", "a", "c", "d", "friend"];

createFlow("#packets", {
    model: {
        boards: [[-5, 0, 2.6, 3.4, "oak"], [0, 0, 7, 6, "city"], [5, 0, 2.6, 3.4, "oak"]],
        city: [0, 0, 7, 6],
        things: {
            you: { kind: "phone", at: [-5, 0], label: "You" },
            a: { kind: "router", at: [-2.5, 0], label: "Router" },
            b: { kind: "router", at: [0, -1.5], label: "Router" },
            c: { kind: "router", at: [0, 1.6], label: "Router" },
            d: { kind: "router", at: [2.5, 0], label: "Router" },
            friend: { kind: "phone", at: [5, 0], label: "Friend" },
        },
        links: ["you-a", "a-b", "a-c", "b-d", "c-d", "d-friend"],
        view: { x: 0, z: 0, wide: 13.2, high: 7.2, up: 0.78 },
        screens: (story, step) => {
            const call = { kind: "phone", color: "#0e4a4e", ink: "#fff", title: "Call", wave: true };
            if (story === "call") return { you: call, friend: call };
            return {
                you: { kind: "phone", title: "Your photo", photo: "hills", note: step < 3 ? "Send" : "Sending" },
                friend: step === 6 ? { kind: "phone", title: "New photo", photo: "hills", note: "Complete" } : { kind: "phone", title: "Friend", note: step === 5 ? "3 is missing" : "" },
            };
        },
    },
    places: { you: [100, 150], a: [215, 150], b: [320, 80], c: [320, 220], d: [425, 150], friend: [540, 150] },
    moves: {
        photo: {
            3: (send) => {
                send("1", over, { time: 2600, end: [0, -45] });
                send("2", under, { time: 2600, delay: 500 });
            },
            4: (send) => {
                send("3", ["you", "a", "c"], { color: LOST, time: 1500 });
                send("4", over, { time: 2600, delay: 500, end: [0, 45] });
            },
            5: (send) => {
                send("3 is missing", reversed(over), { color: ANSWER, leave: true });
                send("3", over, { time: 2200, delay: 2000 });
            },
        },
        call: {
            2: (send) => {
                for (let i = 0; i < 6; i++) {
                    if (i === 3) send("♪", ["you", "a", "c"], { color: LOST, delay: i * 400, time: 1200 });
                    else send("♪", i % 2 ? under : over, { delay: i * 400, leave: true });
                }
            },
            3: (send) => {
                for (let i = 0; i < 6; i++) send("♪", over, { delay: i * 400, leave: i < 5 });
            },
        },
    },
});

// The network that the reader builds
const NAMES = { you: "You", a: "A", b: "B", c: "C", d: "D", cafe: "Café" };
const network = document.querySelector("#network");
const map = network.querySelector("svg");
const cables = [...network.querySelectorAll(".wire")];
const result = network.querySelector("#network-result");
const messenger = createMessenger(map, map.querySelector(".messages"), {
    you: [70, 150], a: [215, 65], b: [215, 235], c: [400, 65], d: [400, 235], cafe: [560, 150],
});
keepLabelsReadable(map, messenger.refit);

const works = (cable) => cable.getAttribute("aria-pressed") === "true";

// Looks at all ways of one step, then two steps and so on. The first way that arrives is the shortest.
function findRoute() {
    const ways = [["you"]];
    const seen = new Set(["you"]);
    for (const way of ways) {
        const here = way.at(-1);
        if (here === "cafe") return way;
        for (const cable of cables.filter(works)) {
            const { from, to } = cable.dataset;
            const next = from === here ? to : to === here ? from : null;
            if (!next || seen.has(next)) continue;
            seen.add(next);
            ways.push([...way, next]);
        }
    }
    return null;
}

for (const cable of cables) {
    const toggle = () => {
        const { from, to } = cable.dataset;
        cable.setAttribute("aria-pressed", !works(cable));
        messenger.clear();
        result.textContent = `The cable ${NAMES[from]}–${NAMES[to]} is ${works(cable) ? "repaired" : "cut"}.`;
    };
    cable.addEventListener("click", toggle);
    cable.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        toggle();
    });
}
network.querySelector("#network-send").addEventListener("click", () => {
    messenger.clear();
    const route = findRoute();
    if (!route) {
        result.textContent = "There is no way to the café. The message cannot arrive.";
        return;
    }
    messenger.send("Hello", route, { time: 700 * (route.length - 1) });
    result.textContent = `It arrived: ${route.map((name) => NAMES[name]).join(" → ")}. Routers on the way: ${route.length - 2}.`;
});
network.querySelector("#network-repair").addEventListener("click", () => {
    for (const cable of cables) cable.setAttribute("aria-pressed", "true");
    messenger.clear();
    result.textContent = "All cables work. Send a message.";
});
