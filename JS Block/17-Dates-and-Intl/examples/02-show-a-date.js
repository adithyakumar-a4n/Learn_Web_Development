const date = new Date(2026, 0, 15);
const options = { dateStyle: "long" };

console.log(new Intl.DateTimeFormat("en-IN", options).format(date));
console.log(new Intl.DateTimeFormat("en-US", options).format(date));
console.log(new Intl.DateTimeFormat("de", options).format(date));
