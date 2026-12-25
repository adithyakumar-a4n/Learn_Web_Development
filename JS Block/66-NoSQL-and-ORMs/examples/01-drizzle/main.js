import { asc, lt } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { drinks } from "./schema.js";

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle(pool);

await pool.query(`
    DROP TABLE IF EXISTS drinks;
    CREATE TABLE drinks (
        id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        name text NOT NULL,
        price integer NOT NULL
    );
`);

await db.insert(drinks).values([
    { name: "Tea", price: 20 },
    { name: "Lassi", price: 50 },
    { name: "Coffee", price: 30 }
]);

const query = db.select().from(drinks).where(lt(drinks.price, 40)).orderBy(asc(drinks.name));

console.log(query.toSQL().sql);
console.log(await query);
await pool.end();
