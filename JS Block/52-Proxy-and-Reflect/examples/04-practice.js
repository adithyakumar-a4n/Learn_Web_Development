const dish = new Proxy({ name: "Dosa" }, {
    get: (target, key, receiver) => key in target ? Reflect.get(target, key, receiver) : "unknown"
});
console.log(dish.name, dish.price);

const list = new Proxy(["a", "b", "c"], {
    get(target, key, receiver) {
        if (typeof key === "string" && /^-\d+$/.test(key)) return target.at(Number(key));
        return Reflect.get(target, key, receiver);
    }
});
console.log(list[-1], list[0], list.length);
