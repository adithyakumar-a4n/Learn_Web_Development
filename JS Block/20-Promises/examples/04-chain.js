const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

wait(100)
    .then(() => {
        console.log("Water boils");
        return wait(100);
    })
    .then(() => {
        console.log("Tea is in the pot");
        return "a cup of tea";
    })
    .then((result) => console.log(`Here is ${result}`))
    .catch((error) => console.log(error.message));
