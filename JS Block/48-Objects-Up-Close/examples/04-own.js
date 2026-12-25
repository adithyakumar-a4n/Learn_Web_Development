const dish = { name: "Dosa" };

console.log("toString" in dish);
console.log(Object.hasOwn(dish, "toString"));
console.log(Object.hasOwn(dish, "name"));
