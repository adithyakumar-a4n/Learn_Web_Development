function makeTea(sugar) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (sugar > 5) reject(new Error("That is too sweet."));
            else resolve(`Tea with ${sugar} sugar`);
        }, 200);
    });
}

makeTea(9)
    .then((tea) => console.log(tea))
    .catch((error) => console.log(`Sorry: ${error.message}`))
    .finally(() => console.log("The kitchen is free again."));
