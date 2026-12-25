import { pool, transaction } from "./db.js";

await pool.query(`
    DROP TABLE IF EXISTS orders, stock;
    CREATE TABLE stock (dish text PRIMARY KEY, amount integer NOT NULL);
    CREATE TABLE orders (id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY, dish text NOT NULL);
    INSERT INTO stock VALUES ('Dosa', 2);
`);

async function order(dish) {
    return transaction(async (client) => {
        const taken = await client.query(
            "UPDATE stock SET amount = amount - 1 WHERE dish = $1 AND amount > 0",
            [dish]
        );
        if (taken.rowCount === 0) throw new Error(`${dish} is sold out`);
        await client.query("INSERT INTO orders (dish) VALUES ($1)", [dish]);
    });
}

const results = await Promise.allSettled([order("Dosa"), order("Dosa"), order("Dosa")]);
const failed = results.filter((result) => result.status === "rejected");

console.log("failed:", failed.length, "·", failed[0].reason.message);
console.log((await pool.query("SELECT amount FROM stock")).rows);
console.log((await pool.query("SELECT count(*)::int AS orders FROM orders")).rows);

await pool.end();
