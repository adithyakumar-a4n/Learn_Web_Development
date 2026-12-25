import { createServer } from "node:http";

const server = createServer((request, response) => {
    response.setHeader("Content-Type", "text/plain; charset=utf-8");
    response.end("Hello from the server");
});

server.listen(4000, () => {
    console.log("Open http://localhost:4000");
});
