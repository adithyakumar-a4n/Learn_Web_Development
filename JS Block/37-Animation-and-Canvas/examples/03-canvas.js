const canvas = document.querySelector("canvas");
const context = canvas.getContext("2d");

context.fillStyle = "gold";
context.fillRect(80, 70, 100, 70);

context.fillStyle = "firebrick";
context.beginPath();
context.moveTo(70, 70);
context.lineTo(130, 25);
context.lineTo(190, 70);
context.closePath();
context.fill();

context.fillStyle = "black";
context.font = "14px sans-serif";
context.fillText("Home", 110, 110);
