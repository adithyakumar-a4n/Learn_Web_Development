import { createServer } from "node:http";

const dishes = [{ id: 1, name: "Idli" }, { id: 2, name: "Dosa" }];

function sendJSON(response, status, data) {
    response.writeHead(status, { "Content-Type": "application/json" });
    response.end(JSON.stringify(data));
}

const server = createServer((request, response) => {
    const { pathname } = new URL(request.url, "http://localhost");

    if (request.method === "GET" && pathname === "/dishes") {
        return sendJSON(response, 200, dishes);
    }

    const match = /^\/dishes\/(\d+)$/.exec(pathname);
    if (request.method === "GET" && match) {
        const dish = dishes.find((dish) => dish.id === Number(match[1]));
        if (dish) return sendJSON(response, 200, dish);
    }

    sendJSON(response, 404, { error: "Not found" });
});

server.listen(4000, () => console.log("Open http://localhost:4000/dishes"));
