const original = { name: "Order", address: { city: "Hyderabad" } };
const shallow = { ...original };
const deep = structuredClone(original);

shallow.address.city = "Chennai";

console.log(original.address.city);
console.log(deep.address.city);
