const price = 20;

function show() {
    try {
        console.log(price);
    } catch (error) {
        console.log(error.name);
    }
    const price = 40;
}

show();
