async function send(body) {
    const response = await fetch("http://localhost:4000/dishes", { method: "POST", body });
    console.log(response.status, await response.json());
}

await send(JSON.stringify({ name: "Vada" }));
await send(JSON.stringify({ price: 20 }));
await send("{oops");
