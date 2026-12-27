const id = Symbol("id");
const film = { title: "Blue Hour", [id]: 42 };

console.log(film[id]);
console.log(Object.keys(film));
console.log(Symbol("id") === Symbol("id"));
