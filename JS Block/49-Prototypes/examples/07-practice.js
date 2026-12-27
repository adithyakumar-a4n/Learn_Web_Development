function chain(object) {
    let count = 0;
    let current = Object.getPrototypeOf(object);
    while (current !== null) {
        count++;
        current = Object.getPrototypeOf(current);
    }
    return count;
}

console.log(chain({}), chain([]), chain(new TypeError()));

function myNew(Constructor, ...values) {
    const object = Object.create(Constructor.prototype);
    const result = Constructor.apply(object, values);
    return typeof result === "object" && result !== null ? result : object;
}

function Dish(name) {
    this.name = name;
}

const dosa = myNew(Dish, "Dosa");
console.log(dosa.name, dosa instanceof Dish);
