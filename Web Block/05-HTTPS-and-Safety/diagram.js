const both = ["you", "wifi", "server"];

createFlow("#spy", {
    model: {
        boards: [[-2.6, 0.6, 8, 6.4, "oak"], [4.1, 0.6, 4.4, 6.4, "stone"]],
        things: {
            you: { kind: "laptop", at: [-4.7, -0.7], label: "You" },
            wifi: { kind: "wifi", at: [-0.7, -0.8], label: "Café Wi-Fi" },
            server: { kind: "server", racks: 2, at: [4.2, -0.8], label: "Website" },
            stranger: { kind: "laptop", dark: true, at: [-0.7, 2.3], label: "Stranger" },
            cup: { kind: "cup", at: [-3.3, 2.1] },
            lock: { kind: "padlock", at: [1.75, 0.2] },
        },
        links: ["you~wifi", "wifi-server", "wifi!stranger"],
        view: { x: -0.2, z: 0.6, y: 0.5, wide: 13.4, high: 7.4, up: 0.66 },
        secure: "https:2-4 fake:2-3",
        show: { lock: "https:2-4 fake:2-3" },
        screens: (story, step) => {
            const seen = {
                http: step === 3 ? ["POST /login", "user=me", "# password=tea123"] : ["Listening ..."],
                https: step === 4 ? ["To: 203.0.113.10", "8f 1c a9 04 7e", "d2 55 b0 3a 91"] : ["Listening ..."],
                fake: ["Listening ..."],
            }[story];
            return {
                you: { address: story === "fake" ? "cafe-example.test/login" : "cafe.example/login", secure: story !== "http" && step > 1, body: "login" },
                stranger: { kind: "text", paper: "#f7efe6", size: 104, lines: seen },
            };
        },
    },
    places: { you: [130, 105], wifi: [250, 105], server: [518, 105], stranger: [250, 205] },
    moves: {
        http: {
            2: (send) => send("password=tea123", both, { color: LOST, time: 2600 }),
            3: (send) => send("password=tea123", ["wifi", "stranger"], { color: LOST, leave: true }),
        },
        https: {
            1: (send) => send("Certificate", ["server", "wifi", "you"], { open: true, color: ANSWER }),
            2: (send) => {
                send("Half a key", both, { open: true, leave: true });
                send("Half a key", ["server", "wifi", "you"], { open: true, color: ANSWER, delay: 1900 });
            },
            3: (send) => send("•••••••••", both, { time: 2600 }),
            4: (send) => send("8f 1c a9 04", ["wifi", "stranger"], { color: "#48605f", leave: true }),
        },
        fake: {
            2: (send) => send("Certificate", ["server", "wifi", "you"], { open: true, color: ANSWER }),
            3: (send) => send("•••••••••", both, { color: LOST, time: 2600 }),
        },
    },
});

// The cipher: every letter moves the same number of places.
const cipherText = document.querySelector("#cipher-text");
const cipherKey = document.querySelector("#cipher-key");
const cipherAll = document.querySelector("#cipher-all");

function shift(text, places) {
    return text.replace(/[a-z]/gi, (letter) => {
        const first = letter <= "Z" ? 65 : 97;
        return String.fromCharCode((letter.charCodeAt(0) - first + places + 26) % 26 + first);
    });
}
function encrypt() {
    document.querySelector("#cipher-value").textContent = cipherKey.value;
    document.querySelector("#cipher-result").textContent = shift(cipherText.value, Number(cipherKey.value)) || " ";
    cipherAll.hidden = true;
}
cipherText.addEventListener("input", encrypt);
cipherKey.addEventListener("input", encrypt);
document.querySelector("#cipher-break").addEventListener("click", () => {
    const secret = shift(cipherText.value, Number(cipherKey.value));
    const tries = Array.from({ length: 25 }, (_, i) => `Key ${String(i + 1).padStart(2)}:  ${shift(secret, -(i + 1))}`);
    cipherAll.textContent = tries.join("\n");
    cipherAll.hidden = false;
});
encrypt();
