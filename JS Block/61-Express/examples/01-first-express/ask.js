for (const path of ["/dishes?max=50", "/dishes/2", "/dishes/9"]) {
    const response = await fetch(`http://localhost:4000${path}`);
    console.log(path, response.status, await response.json());
}
