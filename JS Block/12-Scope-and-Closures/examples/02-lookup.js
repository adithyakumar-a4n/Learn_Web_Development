const city = "Hyderabad";

function outer() {
    const street = "Main Road";

    function inner() {
        const house = 7;
        console.log(house, street, city);
    }

    inner();
}

outer();
