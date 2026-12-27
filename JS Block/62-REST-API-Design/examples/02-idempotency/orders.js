const orders = [];
const answers = new Map();

export function createOrder(key, order) {
    if (answers.has(key)) return answers.get(key);

    const saved = { id: orders.length + 1, ...order };
    orders.push(saved);
    answers.set(key, saved);
    return saved;
}

export const countOrders = () => orders.length;
