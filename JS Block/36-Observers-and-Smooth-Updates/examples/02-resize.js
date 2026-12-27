const observer = new ResizeObserver(([entry]) => {
    document.querySelector("output").textContent = `${Math.round(entry.contentRect.width)} px`;
});

observer.observe(document.querySelector("#box"));
