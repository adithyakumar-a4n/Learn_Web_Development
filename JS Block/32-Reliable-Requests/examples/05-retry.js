async function retry(action, attempts = 3, delay = 50) {
    for (let attempt = 1; ; attempt++) {
        try {
            return await action();
        } catch (error) {
            if (attempt === attempts) throw error;
            console.log(`Attempt ${attempt} failed`);
            await new Promise((resolve) => setTimeout(resolve, delay * 2 ** attempt));
        }
    }
}

let calls = 0;

async function load() {
    calls++;
    if (calls < 3) throw new Error("No network");
    return "Loaded";
}

retry(load).then(console.log);
