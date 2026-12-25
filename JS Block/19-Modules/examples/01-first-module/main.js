import { withTax, currency } from "./prices.js";

console.log(`${currency}${withTax(100)}`);
