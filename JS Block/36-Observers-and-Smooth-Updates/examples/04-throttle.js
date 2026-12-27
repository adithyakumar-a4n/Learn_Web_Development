function throttle(action, delay) {
    let last = -Infinity;

    return (...values) => {
        const now = performance.now();
        if (now - last < delay) return;
        last = now;
        action(...values);
    };
}

let all = 0;
let some = 0;

const handle = throttle(() => {
    some++;
    document.querySelector("#some").textContent = some;
}, 200);

document.querySelector("#area").addEventListener("pointermove", () => {
    all++;
    document.querySelector("#all").textContent = all;
    handle();
});
