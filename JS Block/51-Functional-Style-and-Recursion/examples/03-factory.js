const hasMinimum = (minimum) => (dish) => dish.price >= minimum;
const byPrice = (a, b) => a.price - b.price;
const getName = (dish) => dish.name;

const dishes = [{ name: "Dosa", price: 60 }, { name: "Tea", price: 20 }, { name: "Vada", price: 45 }];

console.log(dishes.filter(hasMinimum(40)).toSorted(byPrice).map(getName));
