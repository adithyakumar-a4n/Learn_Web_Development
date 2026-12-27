createFlow("#publish", {
    model: {
        boards: [[-4.5, 0, 4.2, 5.8, "oak"], [0.6, 0, 5.4, 5.8, "stone"], [5.1, 0, 3, 5.8, "oak"]],
        things: {
            you: { kind: "laptop", at: [-4.6, -0.5], label: "You" },
            host: { kind: "server", racks: 2, at: [0.3, -1.3], label: "Host" },
            copy: { kind: "page", at: [1.95, -0.7], label: "Your files" },
            lock: { kind: "padlock", at: [-1.35, -0.4] },
            dns: { kind: "cabinet", at: [0.6, 1.8], label: "DNS", cards: ["cafe", "museum", "shop", "school"], open: 0 },
            visitor: { kind: "phone", at: [5.1, -0.3], label: "Visitor" },
        },
        links: ["you-host", "host-visitor", "you-dns", "dns-visitor"],
        alias: { out: "host", hostDown: "host", dnsLeft: "dns", dnsRight: "dns", dnsUp: "dns" },
        view: { x: 0, z: 0, y: 0.5, wide: 14, high: 7, up: 0.68 },
        show: { copy: "3-6", lock: "5-6", dns: "2-6", visitor: "6" },
        screens: (story, step) => ({
            you: step === 3 ? { body: "push" } : { body: "folder" },
            visitor: { kind: "phone", title: "Menu", page: "cafe.example", photo: "latte", note: "Latte, ₹160" },
        }),
    },
    places: { you: [135, 105], host: [280, 105], out: [365, 105], visitor: [540, 105], dnsLeft: [282, 250], hostDown: [322, 145], dnsRight: [358, 250], dnsUp: [322, 235] },
    moves: {
        site: {
            3: (send) => send("Files", ["you", "host"]),
            4: (send) => send("Address of the host", ["you", "dnsLeft"]),
            6: (send) => {
                send("Where?", ["visitor", "dnsRight"], { time: 1200, leave: true });
                send("203.0.113.10", ["dnsRight", "visitor"], { color: ANSWER, time: 1200, delay: 1300, leave: true });
                send("GET /", ["visitor", "out"], { time: 1200, delay: 2700, leave: true });
                send("Page", ["out", "visitor"], { color: ANSWER, time: 1200, delay: 4000 });
            },
        },
    },
});

// Bring the steps into the right order with the arrow buttons.
const order = document.querySelector("#order-list");
const orderResult = document.querySelector("#order-result");

function updateArrows() {
    [...order.children].forEach((item, i, all) => {
        const [up, down] = item.querySelectorAll("button");
        up.disabled = i === 0;
        down.disabled = i === all.length - 1;
    });
}
for (const item of order.children) {
    const text = item.textContent;
    const move = (direction) => {
        if (direction < 0) item.previousElementSibling.before(item);
        else item.nextElementSibling.after(item);
        updateArrows();
        for (const other of order.children) other.className = "";
        orderResult.textContent = `Now step ${[...order.children].indexOf(item) + 1}: ${text}`;
        const [up, down] = item.querySelectorAll("button");
        const pressed = direction < 0 ? up : down;
        (pressed.disabled ? (direction < 0 ? down : up) : pressed).focus();
    };
    const buttons = [["↑", "Move up", -1], ["↓", "Move down", 1]].map(([sign, label, direction]) => {
        const button = make("button", { type: "button", textContent: sign, title: label });
        button.setAttribute("aria-label", `${label}: ${text}`);
        button.addEventListener("click", () => move(direction));
        return button;
    });
    item.replaceChildren(make("span", { textContent: text }), make("span", { className: "controls" }, ...buttons));
}
document.querySelector("#order-check").addEventListener("click", () => {
    const items = [...order.children];
    const right = items.filter((item, i) => {
        const correct = Number(item.dataset.place) === i + 1;
        item.className = correct ? "right" : "wrong";
        return correct;
    }).length;
    orderResult.textContent = right === items.length ? "All eight are right. You know how the web works!" : `${right} of ${items.length} are in the right place. The others have an orange line.`;
});
document.querySelector("#order-controls").hidden = false;
updateArrows();
