import express from "express";

const app = express();
const dishes = [
    { id: 1, name: "Idli", price: 40 },
    { id: 2, name: "Dosa", price: 60 }
];

app.get("/dishes", (request, response) => {
    const maximum = Number(request.query.max ?? Infinity);
    response.json(dishes.filter((dish) => dish.price <= maximum));
});

app.get("/dishes/:id", (request, response) => {
    const dish = dishes.find((dish) => dish.id === Number(request.params.id));
    if (!dish) return response.status(404).json({ error: "Dish not found" });
    response.json(dish);
});

app.listen(4000, () => console.log("Open http://localhost:4000/dishes"));
