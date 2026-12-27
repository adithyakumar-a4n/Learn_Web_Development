async function send(body) {
    const response = await fetch("http://localhost:4000/dishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body
    });
    console.log(response.status, await response.json());
}

await send(`{ "name": "Dosa", "price": 60 }`);
await send(`{ "name": "Dosa", "price": 70 }`);
await send(`{ "name": "Vada", "price": "cheap" }`);
await send(`{ oops`);
