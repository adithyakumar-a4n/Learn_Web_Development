const places = [
    { name: "Charminar", text: "Built in 1591." },
    { name: "Golconda", text: "A fort west of the city." }
];

const template = document.querySelector("#card");

for (const place of places) {
    const card = template.content.cloneNode(true);
    card.querySelector("h2").textContent = place.name;
    card.querySelector("p").textContent = place.text;
    document.querySelector("main").append(card);
}
