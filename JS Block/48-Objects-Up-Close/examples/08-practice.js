function deepFreeze(object) {
    for (const key of Reflect.ownKeys(object)) {
        const value = object[key];
        if (typeof value === "object" && value !== null && !Object.isFrozen(value)) {
            deepFreeze(value);
        }
    }
    return Object.freeze(object);
}

const settings = deepFreeze({ colors: ["gold"] });
console.log(Object.isFrozen(settings.colors));

const cart = { items: [20, 40] };
Object.defineProperty(cart, "total", {
    get() { return this.items.reduce((sum, price) => sum + price, 0); }
});
console.log(cart.total, Object.keys(cart));
