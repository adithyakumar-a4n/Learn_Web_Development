const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
        document.querySelector("#status").textContent =
            entry.isIntersecting ? "You reached the end" : "Scroll down";
    }
});

observer.observe(document.querySelector("#end"));
