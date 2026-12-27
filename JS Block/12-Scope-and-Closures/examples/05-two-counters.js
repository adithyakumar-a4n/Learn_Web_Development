function createCounter() {
    let count = 0;
    return () => ++count;
}

const visitors = createCounter();
const orders = createCounter();

visitors();
visitors();
console.log(visitors(), orders());
