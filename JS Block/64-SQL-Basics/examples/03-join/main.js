import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync(":memory:");

db.exec(`
    CREATE TABLE dishes (id INTEGER PRIMARY KEY, name TEXT NOT NULL, price INTEGER NOT NULL);
    CREATE TABLE orders (
        id      INTEGER PRIMARY KEY,
        dish_id INTEGER NOT NULL REFERENCES dishes(id),
        amount  INTEGER NOT NULL
    );
    INSERT INTO dishes VALUES (1, 'Idli', 40), (2, 'Dosa', 60), (3, 'Vada', 45);
    INSERT INTO orders (dish_id, amount) VALUES (2, 2), (1, 1), (2, 1);
`);

const rows = db.prepare(`
    SELECT dishes.name, orders.amount, orders.amount * dishes.price AS total
    FROM orders
    JOIN dishes ON dishes.id = orders.dish_id
    ORDER BY orders.id
`).all();
console.table(rows);

const summary = db.prepare(`
    SELECT dishes.name, COALESCE(SUM(orders.amount), 0) AS sold
    FROM dishes
    LEFT JOIN orders ON orders.dish_id = dishes.id
    GROUP BY dishes.id
    ORDER BY sold DESC
`).all();
console.table(summary);

try {
    db.exec("INSERT INTO orders (dish_id, amount) VALUES (99, 1)");
} catch (error) {
    console.log(error.message);
}
