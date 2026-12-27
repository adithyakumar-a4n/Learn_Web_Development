const animation = document.querySelector("#box").animate(
    [{ transform: "translateX(0)" }, { transform: "translateX(200px)" }],
    { duration: 2000, iterations: Infinity, direction: "alternate", easing: "ease-in-out" }
);

document.querySelector("button").addEventListener("click", () => {
    if (animation.playState === "running") animation.pause();
    else animation.play();
});
