export function checkDish(input) {
    const fields = {};
    const name = typeof input?.name === "string" ? input.name.trim() : "";
    const price = input?.price;

    if (name === "" || name.length > 60) fields.name = "1 to 60 characters";
    if (!Number.isInteger(price) || price <= 0) fields.price = "A whole number greater than 0";

    if (Object.keys(fields).length > 0) return { ok: false, fields };
    return { ok: true, data: { name, price } };
}
