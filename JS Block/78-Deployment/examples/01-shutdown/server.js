import { createServer } from "node:http";

let stopping = false;

const server = createServer(async (request, response) => {
    if (request.url === "/health/ready") {
        return response.writeHead(stopping ? 503 : 200).end();
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
    response.end("finished");
});

server.listen(4000, () => console.log("Ready"));

function shutdown(signal) {
    if (stopping) return;
    stopping = true;
    console.log(`${signal}: finishing open requests`);

    server.close(() => {
        console.log("All requests are finished");
        // close the database pool here
        process.exit(0);
    });

    setTimeout(() => {
        console.error("This takes too long");
        process.exit(1);
    }, 10_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

// Only for trying it out: stop while a request is running
if (process.argv.includes("--demo")) {
    setTimeout(() => process.emit("SIGTERM"), 100);
    console.log("Answer:", await (await fetch("http://localhost:4000")).text());
}
