const canvas = document.querySelector("canvas");
const context = canvas.getContext("2d");
const ball = { x: 40, y: 40, speedX: 120, speedY: 90, radius: 12 };
let last = performance.now();

function move(seconds) {
    ball.x += ball.speedX * seconds;
    ball.y += ball.speedY * seconds;
    if (ball.x < ball.radius) ball.speedX = Math.abs(ball.speedX);
    if (ball.x > canvas.width - ball.radius) ball.speedX = -Math.abs(ball.speedX);
    if (ball.y < ball.radius) ball.speedY = Math.abs(ball.speedY);
    if (ball.y > canvas.height - ball.radius) ball.speedY = -Math.abs(ball.speedY);
}

function draw() {
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "goldenrod";
    context.beginPath();
    context.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    context.fill();
}

function frame(now) {
    const seconds = Math.min(Math.max(now - last, 0) / 1000, 0.1);
    last = now;
    move(seconds);
    draw();
    requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
