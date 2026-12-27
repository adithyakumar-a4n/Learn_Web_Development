const date = new Date(2026, 0, 25);
date.setDate(date.getDate() + 10);

console.log(date.getDate(), date.getMonth() + 1);
