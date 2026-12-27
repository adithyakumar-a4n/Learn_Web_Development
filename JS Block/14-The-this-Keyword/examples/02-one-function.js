function describe() {
    return `${this.name} costs ₹${this.price}`;
}

const tea = { name: "Tea", price: 20, describe };
const dosa = { name: "Dosa", price: 80, describe };

console.log(tea.describe());
console.log(dosa.describe());
