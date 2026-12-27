const user = { name: "Adithya" };
const { name: userName, level = "Beginner" } = user;

console.log(userName);
console.log(level);
