const numbers = process.argv.slice(2).map(Number);

if (numbers.length === 0 || numbers.some(Number.isNaN)) {
    console.error("Usage: node add.js 2 3 4");
    process.exitCode = 1;
} else {
    console.log(numbers.reduce((sum, number) => sum + number, 0));
}
