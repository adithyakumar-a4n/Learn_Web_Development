const items = document.querySelectorAll("li");
let number = 1;

for (const item of items) {
    item.textContent = `${number}. ${item.textContent}`;
    number++;
}

console.log(items.length);
