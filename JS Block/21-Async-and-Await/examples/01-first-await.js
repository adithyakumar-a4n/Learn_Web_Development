const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function makeTea() {
    console.log("Water boils");
    await wait(100);
    console.log("Tea is in the pot");
    await wait(100);
    return "a cup of tea";
}

async function start() {
    const result = await makeTea();
    console.log(`Here is ${result}`);
}

start();
console.log("Meanwhile, the page still works");
