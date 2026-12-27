function divide(total, people) {
    if (people === 0) {
        throw new Error("Cannot share between 0 people.");
    }
    return total / people;
}

try {
    console.log(divide(900, 3));
    console.log(divide(900, 0));
} catch (error) {
    console.log(error.message);
}
