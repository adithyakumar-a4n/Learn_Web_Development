self.addEventListener("message", (event) => {
    let sum = 0;
    for (let number = 1; number <= event.data; number++) sum += number;
    self.postMessage(sum);
});
