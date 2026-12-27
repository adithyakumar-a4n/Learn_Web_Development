function* countFrom(start) {
    for (let number = start; ; number++) {
        yield number;
    }
}

for (const number of countFrom(10)) {
    if (number > 12) break;
    console.log(number);
}
