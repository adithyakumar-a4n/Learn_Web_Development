async function send(headers) {
    const response = await fetch("http://localhost:4000/dishes", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({ name: "Vada" })
    });
    console.log(response.status, await response.json());
}

await send({});
await send({ "X-Key": "open-sesame" });
