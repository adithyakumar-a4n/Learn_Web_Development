createFlow("#sites", {
    model: {
        boards: [[-4.1, 0.1, 4.2, 4.6, "oak"], [2.3, 0.1, 8, 4.6, "stone"]],
        things: {
            you: { kind: "laptop", at: [-4.1, 0], label: "Browser" },
            server: { kind: "server", racks: 2, at: [0.9, -0.3], label: "Server" },
            file: { kind: "page", at: [2.6, 0.7], label: "hours.html" },
            database: { kind: "database", at: [4.9, -0.2], label: "Database" },
        },
        links: ["you-server", "server-database"],
        view: { x: 0.05, z: 0, y: 0.6, wide: 12.8, high: 6, up: 0.56 },
        show: { file: "static:2" },
        screens: (story, step) => ({
            you: {
                static: { address: "cafe.example/hours.html", body: step === 3 ? "hours" : "blank" },
                dynamic: { address: "cafe.example/my-orders", body: step === 5 ? "orders" : "blank" },
                app: { address: "cafe.example/my-orders", body: step === 3 ? "orders" : "plain" },
            }[story],
        }),
    },
    places: { you: [132, 135], server: [332, 135], database: [550, 135] },
    moves: {
        static: {
            1: (send) => send("/hours.html", ["you", "server"]),
            3: (send) => send("hours.html", ["server", "you"], { color: ANSWER }),
        },
        dynamic: {
            1: (send) => send("/my-orders", ["you", "server"]),
            2: (send) => send("Orders of 27?", ["server", "database"]),
            3: (send) => send("2 rows", ["database", "server"], { color: ANSWER }),
            5: (send) => send("Your page", ["server", "you"], { color: ANSWER }),
        },
        app: {
            1: (send) => send("/api/orders", ["you", "server"]),
            2: (send) => {
                send("Orders?", ["server", "database"], { time: 1200, leave: true });
                send("Rows", ["database", "server"], { color: ANSWER, time: 1200, delay: 1300, leave: true });
                send("JSON", ["server", "you"], { color: ANSWER, delay: 2600 });
            },
        },
    },
});

createSort("#where");
