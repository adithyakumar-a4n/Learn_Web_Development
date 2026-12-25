function createDiscount(percent) {
    return (price) => price - (price * percent) / 100;
}

const studentPrice = createDiscount(20);
const salePrice = createDiscount(50);

console.log(studentPrice(500), salePrice(500));
