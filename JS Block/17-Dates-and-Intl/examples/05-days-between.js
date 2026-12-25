const today = new Date(Date.UTC(2026, 0, 15));
const event = new Date(Date.UTC(2026, 2, 1));
const oneDay = 24 * 60 * 60 * 1000;

console.log((event - today) / oneDay);
console.log(today < event);
