import express from "express";
import helmet from "helmet";

const app = express();
app.disable("x-powered-by");
app.use(helmet());

app.get("/", (request, response) => response.send("Hello"));
app.listen(4000, () => console.log("Ready"));
