createFlow("#services", {
    model: {
        boards: [[-4.9, 0, 3.9, 4.4, "oak"], [-0.3, 0, 4.9, 5.4, "city"], [4.75, 0, 4.8, 5.8, "stone"]],
        city: [-0.3, 0, 4.9, 5.4],
        things: {
            you: { kind: "laptop", at: [-4.9, -0.1], label: "You" },
            r1: { kind: "router", at: [-1.7, 0.2], label: "Router" },
            r2: { kind: "router", at: [1.1, 0.2], label: "Router" },
            web: { kind: "server", at: [3.7, -1.9], label: "Web server" },
            mail: { kind: "server", at: [5.7, -0.5], label: "Mail server" },
            friend: { kind: "phone", at: [4.1, 1.75], label: "Friend" },
        },
        links: ["you-r1", "r1-r2", "r2-web", "r2-mail", "r2-friend"],
        view: { x: 0.1, z: 0.1, wide: 14.4, high: 7, up: 0.72 },
        screens: (story, step) => ({
            you: { web: { address: "cafe.example/menu", secure: true, body: step === 3 ? "photo" : "blank" }, mail: { body: "mail" }, call: { body: "call" } }[story],
            friend: story === "call" ? { kind: "phone", color: "#0e4a4e", ink: "#fff", title: "Your call", wave: true } : { kind: "phone", title: "10:42", note: "No calls" },
        }),
    },
    places: { you: [125, 160], r1: [245, 160], r2: [375, 160], web: [522, 66], mail: [522, 160], friend: [530, 257] },
    moves: {
        web: {
            2: (send) => send("Page, please", ["you", "r1", "r2", "web"], { time: 2400 }),
            3: (send) => send("Page", ["web", "r2", "r1", "you"], { color: ANSWER, time: 2400 }),
        },
        mail: {
            2: (send) => send("Email", ["you", "r1", "r2", "mail"], { time: 2400 }),
        },
        call: {
            2: (send) => {
                for (let i = 0; i < 4; i++) send("♪", ["you", "r1", "r2", "friend"], { delay: i * 350, leave: i < 3 });
            },
            3: (send) => {
                for (let i = 0; i < 4; i++) {
                    send("♪", ["you", "r1", "r2", "friend"], { delay: i * 700, leave: i < 3 });
                    send("♫", ["friend", "r2", "r1", "you"], { color: ANSWER, delay: 350 + i * 700, leave: i < 3 });
                }
            },
        },
    },
});

createSort("#web-or-not");
