async function send(body) {
    const response = await fetch("http://localhost:4000/pictures", { method: "POST", body });
    console.log(response.status, await response.json());
}

const png = new Uint8Array(100);
png.set([0x89, 0x50, 0x4e, 0x47]);

await send(png);
await send("<script>alert(1)</script>");
