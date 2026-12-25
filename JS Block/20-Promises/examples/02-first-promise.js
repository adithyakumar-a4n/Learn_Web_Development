function makeTea(sugar) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (sugar > 5) {
                reject(new Error("That is too sweet."));
            } else {
                resolve(`Tea with ${sugar} sugar`);
            }
        }, 200);
    });
}

makeTea(1).then((tea) => {
    console.log(tea);
});

console.log("Waiting…");
