const dish = {
    describe() {
        return `${this.name}: ₹${this.price}`;
    }
};

const dosa = Object.create(dish);
dosa.name = "Dosa";
dosa.price = 60;

console.log(dosa.describe());
console.log(Object.keys(dosa));
