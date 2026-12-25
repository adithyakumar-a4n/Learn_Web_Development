const paragraph = document.querySelector("p");

console.log(paragraph.children.length);

for (const node of paragraph.childNodes) {
    console.log(node.nodeType, node.nodeName);
}
