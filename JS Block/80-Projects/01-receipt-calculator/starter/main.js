// All prices are in paise, so that every calculation is exact. 4000 paise = ₹40.
const menu = [
    { id: "idli", name: "Idli", price: 4000 },
    { id: "dosa", name: "Masala dosa", price: 9000 },
    { id: "tea", name: "Tea", price: 2000 }
];

const order = [
    { id: "dosa", amount: 2 },
    { id: "tea", amount: 3 },
    { id: "idli", amount: 1 }
];

const TAX_PERCENT = 5;
const DISCOUNT_FROM = 25000; // paise
const DISCOUNT_PERCENT = 10;

// Step 1: formatPrice(4000) returns "₹40.00".

// Step 2: findDish("tea") returns the dish from the menu.

// Step 3: createLines(order) returns one object for each line: name, amount, total.

// Step 4: calculateTotals(lines) returns subtotal, discount, tax and total.

// Step 5: print the receipt.
