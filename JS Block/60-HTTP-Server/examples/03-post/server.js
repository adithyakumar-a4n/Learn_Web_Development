import { createServer } from "node:http";

const MAX_BYTES = 10_000;
const dishes = [];

async function readJSON(request) {
    const chunks = [];
    let size = 0;

    for await (const chunk of request) {
        size += chunk.length;
        if (size > MAX_BYTES) throw Object.assign(new Error("Too large"), { status: 413 });
        chunks.push(chunk);
    }

    try {
        return JSON.parse(Buffer.concat(chunks).toString());
    } catch {
        throw Object.assign(new Error("This is not valid JSON"), { status: 400 });
    }
}

function sendJSON(response, status, data) {
    response.writeHead(status, { "Content-Type": "application/json" });
    response.end(JSON.stringify(data));
}

const server = createServer(async (request, response) => {
    try {
        if (request.method === "POST" && request.url === "/dishes") {
            const data = await readJSON(request);
            const name = data?.name;
            if (typeof name !== "string" || name.trim() === "") {
                return sendJSON(response, 400, { error: "The name is missing" });
            }
            const dish = { id: dishes.length + 1, name: name.trim() };
            dishes.push(dish);
            return sendJSON(response, 201, dish);
        }

        sendJSON(response, 404, { error: "Not found" });
    } catch (error) {
        if (!error.status) console.error(error);
        sendJSON(response, error.status ?? 500, {
            error: error.status ? error.message : "Something went wrong"
        });
    }
});

server.listen(4000, () => console.log("Ready"));
