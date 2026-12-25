const dish = { name: "Dosa", price: 60 };

const watched = new Proxy(dish, {
    get(target, key, receiver) {
        console.log(`read ${key}`);
        return Reflect.get(target, key, receiver);
    },
    set(target, key, value, receiver) {
        console.log(`write ${key} = ${value}`);
        return Reflect.set(target, key, value, receiver);
    }
});

watched.price = watched.price + 10;
console.log(dish);
