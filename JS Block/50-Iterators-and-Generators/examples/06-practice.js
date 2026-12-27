function* range(start, end, step = 1) {
    for (let number = start; number < end; number += step) {
        yield number;
    }
}

console.log([...range(0, 10, 3)]);

function* fibonacci() {
    let [a, b] = [0, 1];
    while (true) {
        yield a;
        [a, b] = [b, a + b];
    }
}

const result = [];
for (const number of fibonacci()) {
    if (result.length === 10) break;
    result.push(number);
}
console.log(result);
