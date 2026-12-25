const context = document.querySelector("canvas").getContext("2d");
context.fillStyle = "#1f2937";
context.fillRect(10, 5, 60, 140);

["red", "orange", "green"].forEach((color, index) => {
    context.fillStyle = color;
    context.beginPath();
    context.arc(40, 30 + index * 45, 16, 0, Math.PI * 2);
    context.fill();
});

document.querySelector("button").addEventListener("click", async () => {
    const note = document.querySelector("#note");
    await note.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: "forwards" }).finished;
    note.remove();
});
