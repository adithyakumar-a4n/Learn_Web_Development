const list = document.querySelector("ul");

const observer = new MutationObserver((changes) => {
    for (const change of changes) console.log(`${change.addedNodes.length} added`);
});

observer.observe(list, { childList: true });

document.querySelector("button").addEventListener("click", () => {
    list.append(document.createElement("li"));
});
