const bar = document.querySelector("#bar");
const DURATION = 1000;

document.querySelector("button").addEventListener("click", () => {
    const start = performance.now();

    function step(now) {
        const progress = Math.min(Math.max((now - start) / DURATION, 0), 1);
        bar.style.width = `${progress * 100}%`;
        if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
});
