function createCounter() {
    let count = 0;
    return () => ++count;
}

const tea = createCounter();
const coffee = createCounter();

console.log(tea(), tea(), coffee());
