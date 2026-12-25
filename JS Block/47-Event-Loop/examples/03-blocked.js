const start = Date.now();

setTimeout(() => {
    const late = Date.now() - start >= 100;
    console.log("Later than 100 ms:", late);
}, 10);

while (Date.now() - start < 100) {
    // blocks everything for 100 milliseconds
}

console.log("The loop has finished");
