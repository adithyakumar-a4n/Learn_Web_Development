function orderTea(cups = 1, sugar = "with sugar") {
    return `${cups} tea, ${sugar}`;
}

console.log(orderTea());
console.log(orderTea(2));
console.log(orderTea(3, "no sugar"));
