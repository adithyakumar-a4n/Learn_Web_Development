const good = new Response("[]", { status: 200 });
const bad = new Response("", { status: 404 });

console.log(good.ok, good.status);
console.log(bad.ok, bad.status);
