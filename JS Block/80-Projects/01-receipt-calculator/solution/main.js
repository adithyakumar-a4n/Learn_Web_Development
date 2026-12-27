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
const WIDTH = 32;

const formatPrice = (paise) => `${paise < 0 ? "-" : ""}₹${(Math.abs(paise) / 100).toFixed(2)}`;
const findDish = (id) => menu.find((dish) => dish.id === id);

function createLines(order) {
    return order.map(({ id, amount }) => {
        const dish = findDish(id);
        return { name: dish.name, amount, total: dish.price * amount };
    });
}

function calculateTotals(lines) {
    const subtotal = lines.reduce((sum, line) => sum + line.total, 0);
    const discount = subtotal >= DISCOUNT_FROM ? Math.round(subtotal * DISCOUNT_PERCENT / 100) : 0;
    const tax = Math.round((subtotal - discount) * TAX_PERCENT / 100);
    return { subtotal, discount, tax, total: subtotal - discount + tax };
}

// The text starts at the left, and the price ends at the right.
function row(text, paise) {
    const price = formatPrice(paise);
    return text + price.padStart(WIDTH - text.length);
}

function createReceipt(order) {
    const lines = createLines(order);
    const { subtotal, discount, tax, total } = calculateTotals(lines);

    const rows = [
        "CHAI CORNER, HYDERABAD",
        "-".repeat(WIDTH),
        ...lines.map((line) => row(`${line.amount} x ${line.name}`, line.total)),
        "-".repeat(WIDTH),
        row("Subtotal", subtotal)
    ];

    if (discount > 0) rows.push(row(`Discount ${DISCOUNT_PERCENT}%`, -discount));
    rows.push(row(`Tax ${TAX_PERCENT}%`, tax), row("TOTAL", total));
    return rows.join("\n");
}

console.log(createReceipt(order));
