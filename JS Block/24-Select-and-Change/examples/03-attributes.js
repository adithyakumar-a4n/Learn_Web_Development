const link = document.querySelector("a");
const button = document.querySelector("button");

link.href = "#contact";
link.textContent = "Contact";
button.disabled = false;

console.log(link.getAttribute("href"));
console.log(button.disabled);
