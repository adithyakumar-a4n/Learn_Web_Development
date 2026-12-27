function* filter(values, test) {
    for (const value of values) {
        if (test(value)) yield value;
    }
}

function* take(values, count) {
    if (count <= 0) return;
    for (const value of values) {
        yield value;
        if (--count === 0) return;
    }
}

function* numbers() {
    for (let number = 1; ; number++) yield number;
}

const even = filter(numbers(), (number) => number % 2 === 0);
console.log([...take(even, 3)]);
