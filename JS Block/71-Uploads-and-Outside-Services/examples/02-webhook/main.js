import { isGenuine, sign } from "./signature.js";

const secret = "from-the-environment";
const body = JSON.stringify({ id: "evt_81", type: "payment.received", amount: 180 });
const signature = sign(body, secret);

console.log(isGenuine(body, signature, secret));
console.log(isGenuine(body.replace("180", "1"), signature, secret));

const seen = new Set();

function handle(event) {
    if (seen.has(event.id)) return "already done";
    seen.add(event.id);
    return "order marked as paid";
}

console.log(handle(JSON.parse(body)));
console.log(handle(JSON.parse(body)));
