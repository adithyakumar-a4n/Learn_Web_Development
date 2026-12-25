const square = document.querySelector("#square");
let x = 0;
let y = 0;

square.addEventListener("pointerdown", (event) => {
    square.setPointerCapture(event.pointerId);
});

square.addEventListener("pointermove", (event) => {
    if (!square.hasPointerCapture(event.pointerId)) return;
    x += event.movementX;
    y += event.movementY;
    square.style.translate = `${x}px ${y}px`;
});
