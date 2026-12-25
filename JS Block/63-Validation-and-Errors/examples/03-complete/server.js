import express from "express";
import { z } from "zod";
import { HttpError } from "./errors.js";
import { validate } from "./validate.js";

const Dish = z.object({ name: z.string().min(1), price: z.int().positive() });
const dishes = new Map();
const app = express();
app.use(express.json());

app.post("/dishes", validate(Dish), (request, response) => {
    const { name } = request.body;
    if (dishes.has(name)) throw new HttpError(409, `${name} already exists.`);
    dishes.set(name, request.body);
    response.status(201).json(request.body);
});

app.use((error, request, response, next) => {
    const expected = error.status >= 400 && error.status < 500;
    if (!expected) console.error(error);
    response.status(expected ? error.status : 500).json({
        error: expected ? error.message : "Something went wrong.",
        fields: error.fields
    });
});

app.listen(4000, () => console.log("Ready"));
