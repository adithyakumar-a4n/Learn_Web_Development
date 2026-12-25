class Kitchen extends EventTarget {
    finish(dish) {
        this.dispatchEvent(new CustomEvent("ready", { detail: dish }));
    }
}

const kitchen = new Kitchen();
kitchen.addEventListener("ready", (event) => console.log(`${event.detail} is ready`));
kitchen.finish("Dosa");
