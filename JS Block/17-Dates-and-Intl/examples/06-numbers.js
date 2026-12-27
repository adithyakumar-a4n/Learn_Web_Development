const amount = 1234567.5;

console.log(new Intl.NumberFormat("en-IN").format(amount));
console.log(new Intl.NumberFormat("en-US").format(amount));
console.log(new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(amount));
console.log(new Intl.NumberFormat("en", { style: "percent" }).format(0.18));
console.log(new Intl.NumberFormat("en", { notation: "compact" }).format(amount));
