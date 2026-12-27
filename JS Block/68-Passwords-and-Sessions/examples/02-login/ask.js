let cookie = "";

async function send(method, path, body) {
    const response = await fetch(`http://localhost:4000${path}`, {
        method,
        headers: { "Content-Type": "application/json", cookie },
        body: body && JSON.stringify(body)
    });
    const received = response.headers.get("set-cookie");
    if (received) cookie = received.split(";")[0];
    console.log(method, path, response.status, await response.text());
}

const login = { email: "adithya@example.com", password: "monsoon-in-july" };

await send("GET", "/me");
await send("POST", "/register", login);
await send("POST", "/login", { ...login, password: "wrong" });
await send("POST", "/login", login);
await send("GET", "/me");

const old = cookie;
await send("POST", "/logout");
cookie = old;
await send("GET", "/me");
