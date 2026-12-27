function countPrimes(limit) {
    let count = 0;

    for (let number = 2; number < limit; number++) {
        let prime = true;
        for (let divisor = 2; divisor * divisor <= number; divisor++) {
            if (number % divisor === 0) {
                prime = false;
                break;
            }
        }
        if (prime) count++;
    }

    return count;
}

self.addEventListener("message", (event) => {
    self.postMessage(countPrimes(event.data));
});
