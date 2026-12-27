const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function upload(files) {
    for (const file of files) {
        await wait(50);
        console.log(`${file} uploaded`);
    }
    console.log("All done");
}

upload(["a.jpg", "b.jpg"]);
