const days = [
    { name: "Mon", cups: 3 },
    { name: "Tue", cups: 5 },
    { name: "Wed", cups: 2 }
];

const context = document.querySelector("canvas").getContext("2d");
const highest = Math.max(...days.map((day) => day.cups));
context.font = "14px sans-serif";
context.textAlign = "center";

days.forEach((day, index) => {
    const height = (day.cups / highest) * 120;
    const x = 30 + index * 80;

    context.fillStyle = "gold";
    context.fillRect(x, 150 - height, 60, height);
    context.fillStyle = "black";
    context.fillText(day.name, x + 30, 170);
    context.fillText(day.cups, x + 30, 142 - height);
});
