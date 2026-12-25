const [winner, ...others] = ["Blue team", "Red team", "Green team"];
console.log(winner);
console.log(others);

const { password, ...publicData } = { name: "Adithya", password: "secret", city: "Hyderabad" };
console.log(publicData);
