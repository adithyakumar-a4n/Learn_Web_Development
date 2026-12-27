import { hashPassword, checkPassword } from "./password.js";

const first = await hashPassword("monsoon-in-july");
const second = await hashPassword("monsoon-in-july");

console.log("same password, same hash:", first === second);
console.log(await checkPassword("monsoon-in-july", first));
console.log(await checkPassword("Monsoon-in-july", first));
