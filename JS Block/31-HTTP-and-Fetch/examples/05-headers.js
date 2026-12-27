const response = new Response("{}", {
    headers: { "Content-Type": "application/json", "X-Total": "42" }
});

console.log(response.headers.get("content-type"));
console.log(response.headers.get("x-total"));
console.log(response.headers.get("missing"));
