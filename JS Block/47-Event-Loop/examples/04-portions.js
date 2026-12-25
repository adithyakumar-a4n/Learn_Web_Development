const pause = () => new Promise((resolve) => setTimeout(resolve));

async function work() {
    for (let part = 1; part <= 3; part++) {
        console.log("Part", part);
        await pause();
    }
}

setTimeout(() => console.log("A click could be handled here"), 0);
work();
