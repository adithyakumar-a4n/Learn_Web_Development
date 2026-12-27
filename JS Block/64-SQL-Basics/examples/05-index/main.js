import { DatabaseSync } from "node:sqlite";

const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT)");

const plan = db.prepare("EXPLAIN QUERY PLAN SELECT * FROM users WHERE email = ?");
console.log(plan.get("a@example.com").detail);

db.exec("CREATE INDEX users_email ON users (email)");
const after = db.prepare("EXPLAIN QUERY PLAN SELECT * FROM users WHERE email = ?");
console.log(after.get("a@example.com").detail);
