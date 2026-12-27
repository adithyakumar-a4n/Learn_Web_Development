function every(milliseconds, action) {
    const timer = setInterval(action, milliseconds);
    return { [Symbol.dispose]: () => clearInterval(timer) };
}

async function main() {
    using ticking = every(20, () => {});
    await new Promise((resolve) => setTimeout(resolve, 70));
    console.log("finished, and the timer stops now");
}

await main();
