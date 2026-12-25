const canvas = document.querySelector("canvas");
const context = canvas.getContext("2d");
const gradient = context.createLinearGradient(0, 0, 200, 0);
gradient.addColorStop(0, "black");
gradient.addColorStop(1, "goldenrod");
context.fillStyle = gradient;
context.fillRect(0, 0, 200, 100);

document.querySelector("button").addEventListener("click", () => {
    const image = context.getImageData(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < image.data.length; i += 4) {
        image.data[i] += 30;
        image.data[i + 1] += 30;
        image.data[i + 2] += 30;
    }

    context.putImageData(image, 0, 0);
});
