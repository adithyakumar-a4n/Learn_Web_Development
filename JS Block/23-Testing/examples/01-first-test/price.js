export function priceAfterDiscount(price, percent) {
    return price - (price * percent) / 100;
}
