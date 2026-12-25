const square = document.querySelector("#square");
const start = performance.now();

function step(now) {
    const progress = Math.min(Math.max((now - start) / 2000, 0), 1);
    square.style.transform = `translateX(${progress * 200}px)`;
    if (progress < 1) requestAnimationFrame(step);
}

requestAnimationFrame(step);

const list = document.querySelector("ul");
const end = document.querySelector("#end");

const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;

    for (let i = 0; i < 10; i++) {
        const row = document.createElement("li");
        row.textContent = list.children.length + 1;
        list.append(row);
    }

    observer.unobserve(end);
    if (list.children.length < 100) observer.observe(end);
});

observer.observe(end);
