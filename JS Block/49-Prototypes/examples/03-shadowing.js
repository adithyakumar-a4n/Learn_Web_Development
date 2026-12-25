const standard = { size: "medium" };
const mine = Object.create(standard);

console.log(mine.size);
mine.size = "large";
console.log(mine.size, standard.size);

delete mine.size;
console.log(mine.size);
