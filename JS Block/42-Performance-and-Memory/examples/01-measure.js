function work() {
    let sum = 0;
    for (let i = 0; i < 5_000_000; i++) sum += Math.sqrt(i);
    return sum;
}

document.querySelector("button").addEventListener("click", () => {
    const start = performance.now();
    work();
    const time = performance.now() - start;
    console.log(`${time.toFixed(1)} ms`);
});
