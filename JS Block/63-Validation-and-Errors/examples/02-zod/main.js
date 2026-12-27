import { z } from "zod";
import { Dish } from "./schema.js";

const good = Dish.safeParse({ name: " Dosa ", price: 60, isAdmin: true });
console.log(good.data);

const bad = Dish.safeParse({ name: "", price: -5 });
console.log(z.flattenError(bad.error).fieldErrors);
