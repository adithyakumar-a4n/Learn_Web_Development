for (const path of ["/orders", "/nothing"]) {
    const response = await fetch(`http://localhost:4000${path}`);
    console.log(path, response.status, await response.json());
}
