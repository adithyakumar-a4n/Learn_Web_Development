function wait(milliseconds, signal) {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => resolve("Finished"), milliseconds);

        signal.addEventListener("abort", () => {
            clearTimeout(timer);
            reject(signal.reason);
        }, { once: true });
    });
}

async function main() {
    const controller = new AbortController();
    setTimeout(() => controller.abort(), 50);

    try {
        console.log(await wait(1000, controller.signal));
    } catch (error) {
        console.log(error.name);
    }
}

main();
