import express from "express";

const app = express();

app.use((request, response, next) => {
    console.log(request.method, request.url);
    next();
});

app.use(express.json({ limit: "10kb" }));

function requireKey(request, response, next) {
    if (request.get("X-Key") !== "open-sesame") {
        return response.status(401).json({ error: "The key is missing or wrong" });
    }
    next();
}

app.post("/dishes", requireKey, (request, response) => {
    response.status(201).json({ received: request.body });
});

app.listen(4000, () => console.log("Ready"));
