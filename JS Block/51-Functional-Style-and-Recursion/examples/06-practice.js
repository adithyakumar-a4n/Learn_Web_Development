const rename = (user) => ({ ...user, name: user.name.trim() });
console.log(rename({ name: " Adithya " }));

function flatten(list) {
    const result = [];
    for (const item of list) {
        if (Array.isArray(item)) result.push(...flatten(item));
        else result.push(item);
    }
    return result;
}
console.log(flatten([1, [2, [3, 4]], 5]));

const factorial = (n) => n <= 1 ? 1 : n * factorial(n - 1);
console.log(factorial(5));
