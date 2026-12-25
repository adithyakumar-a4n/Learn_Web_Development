const tasks = [
    Promise.resolve("weather"),
    Promise.reject(new Error("no connection")),
    Promise.resolve("news"),
];

async function load() {
    const results = await Promise.allSettled(tasks);
    for (const result of results) {
        if (result.status === "fulfilled") {
            console.log("Loaded:", result.value);
        } else {
            console.log("Failed:", result.reason.message);
        }
    }
}

load();
