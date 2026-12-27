// A small pretend server, so that you can write requests by hand. Nothing leaves this page.

const DRINKS = { latte: 160, cappuccino: 150, espresso: 120 };
const orders = new Map();
let lastOrder = 0;

const reply = (status, body = "", headers = {}) => ({
    status,
    headers: body ? { "Content-Type": "text/html", ...headers } : headers,
    body,
});

function handle({ method, path, headers, body }) {
    const [address] = path.split("?");
    const order = address.match(/^\/orders\/(\d+)$/)?.[1];
    const routes = {
        "/": ["GET"], "/menu": ["GET"], "/old-menu": ["GET"], "/orders": ["GET", "POST"],
        ...(order && { [address]: ["GET", "DELETE"] }),
    };
    const allowed = routes[address];
    const action = method === "HEAD" ? "GET" : method;

    if (!allowed) return reply("404 Not Found", "<h1>Page not found</h1>");
    if (!allowed.includes(action)) return reply("405 Method Not Allowed", "<h1>You cannot do that here</h1>", { Allow: allowed.join(", ") });
    if (address === "/") return reply("200 OK", "<h1>Welcome to the café</h1>\n<p>Try /menu</p>");
    if (address === "/old-menu") return reply("301 Moved Permanently", "", { Location: "/menu" });
    if (address === "/menu") {
        const rows = Object.entries(DRINKS).map(([name, price]) => `  <li>${name}: ₹${price}</li>`);
        return reply("200 OK", `<h1>Menu</h1>\n<ul>\n${rows.join("\n")}\n</ul>`);
    }
    if (order) {
        const drink = orders.get(order);
        if (!drink) return reply("404 Not Found", "<h1>No such order</h1>");
        if (action === "GET") return reply("200 OK", `<h1>Order ${order}</h1>\n<p>One ${drink}</p>`);
        orders.delete(order);
        return reply("204 No Content");
    }
    if (action === "GET") {
        const rows = [...orders].map(([number, drink]) => `  <li>${number}: ${drink}</li>`);
        return reply("200 OK", `<h1>Orders</h1>\n${rows.length ? `<ul>\n${rows.join("\n")}\n</ul>` : "<p>No orders yet</p>"}`);
    }
    if (!/^application\/x-www-form-urlencoded/.test(headers["content-type"] ?? "")) {
        return reply("415 Unsupported Media Type", "<h1>Say how the body is written</h1>\n<p>Add the header Content-Type: application/x-www-form-urlencoded</p>");
    }
    const drink = new URLSearchParams(body.trim()).get("drink");
    if (!Object.hasOwn(DRINKS, drink ?? "")) return reply("400 Bad Request", `<h1>Which drink?</h1>\n<p>Write a body such as drink=latte</p>`);
    lastOrder += 1;
    orders.set(String(lastOrder), drink);
    return reply("201 Created", `<h1>Thank you!</h1>\n<p>One ${drink} is on its way.</p>`, { Location: `/orders/${lastOrder}` });
}

// Reads the text of a request, and returns the answer of the café.
function askCafe(text) {
    const [head, ...rest] = text.replaceAll("\r", "").trimStart().split("\n\n");
    const [first, ...lines] = head.trimEnd().split("\n");
    const parts = first.match(/^([A-Z]+) (\/\S*) HTTP\/1\.1$/);
    if (!parts) return reply("400 Bad Request", "<h1>I do not understand</h1>\n<p>The first line needs a method, a path and HTTP/1.1</p>");

    const headers = {};
    for (const line of lines) {
        const colon = line.indexOf(":");
        if (colon < 1) return reply("400 Bad Request", "<h1>I do not understand</h1>\n<p>A header needs a name, a colon and a value</p>");
        headers[line.slice(0, colon).toLowerCase()] = line.slice(colon + 1).trim();
    }
    if (!headers.host) return reply("400 Bad Request", "<h1>Which site?</h1>\n<p>The header Host is missing</p>");

    const answer = handle({ method: parts[1], path: parts[2], headers, body: rest.join("\n\n") });
    return parts[1] === "HEAD" ? { ...answer, body: "" } : answer;
}

const REQUESTS = {
    "Read the menu": "GET /menu HTTP/1.1\nHost: cafe.example",
    "Order a latte": "POST /orders HTTP/1.1\nHost: cafe.example\nContent-Type: application/x-www-form-urlencoded\n\ndrink=latte",
    "See the orders": "GET /orders HTTP/1.1\nHost: cafe.example",
    "Cancel order 1": "DELETE /orders/1 HTTP/1.1\nHost: cafe.example",
    "Old address": "GET /old-menu HTTP/1.1\nHost: cafe.example",
};

// Connects a text box for the request with the places for the answer.
function createCafe({ request, sendButton, presets, response, page }) {
    const send = () => {
        const { status, headers, body } = askCafe(request.value);
        const lines = Object.entries(headers).map(([name, value]) => `${name}: ${value}`);
        response.textContent = [`HTTP/1.1 ${status}`, ...lines].join("\n") + (body ? `\n\n${body}` : "");
        // The browser follows a redirect and leaves the page as it is after 204.
        if (status.startsWith("301")) page.srcdoc = askCafe(`GET ${headers.Location} HTTP/1.1\nHost: cafe.example`).body;
        else if (!status.startsWith("204")) page.srcdoc = body;
    };
    for (const [name, text] of Object.entries(REQUESTS)) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = name;
        button.addEventListener("click", () => { request.value = text; send(); });
        presets.append(button);
    }
    sendButton.addEventListener("click", send);
    send();
}
