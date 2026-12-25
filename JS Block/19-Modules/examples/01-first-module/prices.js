const TAX = 0.18;

export function withTax(price) {
    return price * (1 + TAX);
}

export const currency = "₹";
