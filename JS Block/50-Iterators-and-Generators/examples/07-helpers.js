const numbers = [1, 2, 3, 4, 5, 6].values();

console.log(numbers.filter((n) => n % 2 === 0).map((n) => n * 10).take(2).toArray());
