import { createServer } from "node:http";

const listeners = new Set();
let lastId = 0;

function publish(data) {
    lastId++;
    for (const response of listeners) {
        response.write(`id: ${lastId}\ndata: ${JSON.stringify(data)}\n\n`);
    }
}

const server = createServer((request, response) => {
    if (request.url === "/events") {
        response.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" });
        response.write(": connected\n\n");
        listeners.add(response);
        request.on("close", () => listeners.delete(response));
        return;
    }

    if (request.method === "POST" && request.url === "/orders") {
        publish({ dish: "Dosa", listeners: listeners.size });
        return response.writeHead(202).end();
    }

    response.writeHead(404).end();
});

server.listen(4000, () => console.log("Ready"));
