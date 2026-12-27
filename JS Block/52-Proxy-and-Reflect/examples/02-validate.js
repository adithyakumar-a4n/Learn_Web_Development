function checked(target, rules) {
    return new Proxy(target, {
        set(target, key, value, receiver) {
            if (rules[key] && !rules[key](value)) {
                throw new TypeError(`${value} is not allowed for ${key}`);
            }
            return Reflect.set(target, key, value, receiver);
        }
    });
}

const order = checked({}, {
    amount: (value) => Number.isInteger(value) && value > 0
});

order.amount = 2;

try {
    order.amount = -1;
} catch (error) {
    console.log(error.message);
}
