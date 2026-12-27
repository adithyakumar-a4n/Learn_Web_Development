import express from "express";

const app = express();

app.get("/orders", async () => {
    throw new Error("The database password is wrong");
});

app.use((request, response) => {
    response.status(404).json({ error: "Not found" });
});

app.use((error, request, response, next) => {
    if (response.headersSent) return next(error);
    const status = error.status ?? 500;
    if (status >= 500) console.error(error.message);
    response.status(status).json({ error: status >= 500 ? "Something went wrong" : error.message });
});

app.listen(4000, () => console.log("Ready"));
