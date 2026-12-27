const shop = "Tea House";

function showPrice() {
    const price = 20;

    if (price > 10) {
        const note = "No small change needed";
        console.log(shop, price, note);
    }

    console.log(typeof note);
}

showPrice();
console.log(typeof price);
