import { pool } from "./db.js";

await pool.query("DROP TABLE IF EXISTS dishes");
await pool.query(`
    CREATE TABLE dishes (
        id      integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        name    text    NOT NULL UNIQUE,
        price   integer NOT NULL CHECK (price > 0),
        created timestamptz NOT NULL DEFAULT now()
    )
`);

const { rows } = await pool.query(
    "INSERT INTO dishes (name, price) VALUES ($1, $2), ($3, $4) RETURNING id, name",
    ["Idli", 40, "Dosa", 60]
);
console.log(rows);

const result = await pool.query("SELECT name FROM dishes WHERE price < $1", [50]);
console.log(result.rows, result.rowCount);

await pool.end();
