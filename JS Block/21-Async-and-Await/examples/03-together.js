const wait = (ms, value) => new Promise((resolve) => setTimeout(() => resolve(value), ms));

async function compare() {
    let start = performance.now();
    await wait(200);
    await wait(200);
    console.log("One after another:", performance.now() - start > 350);

    start = performance.now();
    const [film, snacks] = await Promise.all([wait(200, "film"), wait(200, "snacks")]);
    console.log("Together:", performance.now() - start < 350);
    console.log(film, snacks);
}

compare();
