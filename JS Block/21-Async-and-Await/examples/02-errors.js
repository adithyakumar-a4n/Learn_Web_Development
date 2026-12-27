async function loadPrice(name) {
    if (name !== "Tea") {
        throw new Error(`${name} is not on the menu.`);
    }
    return 20;
}

async function showPrice(name) {
    try {
        const price = await loadPrice(name);
        console.log(`${name}: ₹${price}`);
    } catch (error) {
        console.log(error.message);
    } finally {
        console.log("Done");
    }
}

showPrice("Pizza");
