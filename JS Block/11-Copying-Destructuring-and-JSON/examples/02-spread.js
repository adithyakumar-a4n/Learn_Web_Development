const list = ["tea", "milk"];
const longer = [...list, "sugar"];

const settings = { theme: "dark", size: 16 };
const changed = { ...settings, size: 20 };

console.log(list, longer);
console.log(settings, changed);
