function createCounter() {
    let count = 0;

    return () => {
        count++;
        return count;
    };
}

const next = createCounter();
console.log(next());
console.log(next());
console.log(next());
