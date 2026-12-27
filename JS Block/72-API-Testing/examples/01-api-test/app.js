import express from "express";

export function createApp({ db }) {
    const app = express();
    app.use(express.json());

    app.get("/dishes", (request, response) => {
        response.json(db.prepare("SELECT id, name, price FROM dishes ORDER BY id").all());
    });

    app.post("/dishes", (request, response) => {
        const { name, price } = request.body ?? {};
        if (typeof name !== "string" || name === "" || !Number.isInteger(price) || price <= 0) {
            return response.status(422).json({ error: "Please check the name and the price" });
        }
        const { lastInsertRowid } = db.prepare("INSERT INTO dishes (name, price) VALUES (?, ?)").run(name, price);
        response.status(201).json({ id: Number(lastInsertRowid), name, price });
    });

    return app;
}
