function reactive(target, onChange) {
    return new Proxy(target, {
        set(target, key, value, receiver) {
            const done = Reflect.set(target, key, value, receiver);
            onChange();
            return done;
        }
    });
}

const state = reactive({ cups: 0 }, render);

function render() {
    document.querySelector("#cups").textContent = `${state.cups} cups`;
}

document.querySelector("button").addEventListener("click", () => {
    state.cups++;
});

render();
