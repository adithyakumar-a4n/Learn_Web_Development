const response = await fetch("http://localhost:4000");

console.log(response.status);
console.log(await response.text());
