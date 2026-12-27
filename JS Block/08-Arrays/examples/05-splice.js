const drinks = ["tea", "coffee", "juice", "water"];

drinks.splice(1, 1);
console.log(drinks);

drinks.splice(1, 0, "milk");
console.log(drinks);
