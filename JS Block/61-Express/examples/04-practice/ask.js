for (let i = 0; i < 2; i++) {
    const response = await fetch("http://localhost:4000/dishes/1", { method: "DELETE" });
    console.log(response.status);
}
