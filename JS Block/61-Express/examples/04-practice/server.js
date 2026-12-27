import express from "express";

const app = express();
let dishes = [{ id: 1, name: "Idli" }];

app.use((request, response, next) => {
    const start = performance.now();
    response.on("finish", () => {
        const fast = performance.now() - start < 1000;
        console.log(request.method, request.url, response.statusCode, fast ? "fast" : "slow");
    });
    next();
});

app.delete("/dishes/:id", (request, response) => {
    const id = Number(request.params.id);
    if (!dishes.some((dish) => dish.id === id)) {
        return response.status(404).json({ error: "Dish not found" });
    }
    dishes = dishes.filter((dish) => dish.id !== id);
    response.status(204).end();
});

app.listen(4000, () => console.log("Ready"));
