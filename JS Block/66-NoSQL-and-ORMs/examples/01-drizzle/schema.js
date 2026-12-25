import { integer, pgTable, text } from "drizzle-orm/pg-core";

export const drinks = pgTable("drinks", {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    name: text().notNull(),
    price: integer().notNull()
});
