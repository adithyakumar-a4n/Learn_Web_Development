createFlow("#lookup", {
    model: {
        boards: [[-4.6, 0.1, 3.9, 4.6, "oak"], [-0.9, 0.1, 2.7, 4.6, "stone"], [3.6, 0, 5.4, 7.4, "city"]],
        city: [3.6, 0, 5.4, 7.4],
        things: {
            you: { kind: "laptop", at: [-4.6, 0], label: "Browser" },
            resolver: { kind: "server", at: [-0.9, -0.1], label: "Resolver" },
            root: { kind: "cabinet", at: [2.6, -2.5], label: "Root", cards: [".com", ".org", ".example", ".in"], open: 2 },
            tld: { kind: "cabinet", at: [4.7, -0.2], label: ".example", cards: ["cafe", "museum", "shop", "school"], open: 0 },
            own: { kind: "cabinet", at: [2.6, 2.2], label: "cafe.example", cards: ["address", "mail"], open: 0 },
        },
        links: ["you-resolver", "resolver-root", "resolver-tld", "resolver-own"],
        view: { x: -0.1, z: 0, wide: 13.6, high: 8, up: 0.74 },
        screens: () => ({ you: { address: "cafe.example", body: "blank" } }),
    },
    places: { you: [130, 165], resolver: [300, 165], root: [525, 62], tld: [525, 165], own: [525, 268] },
    moves: {
        first: {
            1: (send) => send("cafe.example?", ["you", "resolver"]),
            2: (send) => {
                send("?", ["resolver", "root"], { leave: true });
                send("Ask .example", ["root", "resolver"], { color: ANSWER, delay: 1900 });
            },
            3: (send) => {
                send("?", ["resolver", "tld"], { leave: true });
                send("Ask its server", ["tld", "resolver"], { color: ANSWER, delay: 1900 });
            },
            4: (send) => {
                send("?", ["resolver", "own"], { leave: true });
                send("203.0.113.10", ["own", "resolver"], { color: ANSWER, delay: 1900 });
            },
            5: (send) => send("203.0.113.10", ["resolver", "you"], { color: ANSWER }),
        },
        again: {
            1: (send) => send("cafe.example?", ["you", "resolver"]),
            2: (send) => send("203.0.113.10", ["resolver", "you"], { color: ANSWER, time: 900 }),
        },
    },
});

createAddressExplorer(document.querySelector("#address"), document.querySelector(".address-parts"));
