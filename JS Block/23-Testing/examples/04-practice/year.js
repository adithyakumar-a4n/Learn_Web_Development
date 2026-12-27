export function isLeapYear(year) {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function checkPrice(price) {
    if (price < 0) throw new RangeError("The price cannot be negative.");
    return price;
}
