import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";

const MAX_BYTES = 2_000_000;
const KINDS = [
    { ending: "png", start: [0x89, 0x50, 0x4e, 0x47] },
    { ending: "jpg", start: [0xff, 0xd8, 0xff] }
];

class UploadError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

async function readImage(request) {
    const chunks = [];
    let size = 0;
    for await (const chunk of request) {
        size += chunk.length;
        if (size > MAX_BYTES) throw new UploadError(413, "At most 2 MB");
        chunks.push(chunk);
    }
    const data = Buffer.concat(chunks);
    const kind = KINDS.find(({ start }) => start.every((byte, i) => data[i] === byte));
    if (!kind) throw new UploadError(415, "Only PNG and JPEG pictures");
    return { data, ending: kind.ending };
}

await mkdir("uploads", { recursive: true });

const server = createServer(async (request, response) => {
    const reply = (status, body) => {
        response.writeHead(status, { "Content-Type": "application/json" });
        response.end(JSON.stringify(body));
    };

    if (request.method !== "POST" || request.url !== "/pictures") return reply(404, { error: "Not found" });

    try {
        const { data, ending } = await readImage(request);
        const name = `${randomUUID()}.${ending}`;
        await writeFile(`uploads/${name}`, data);
        reply(201, { ending, bytes: data.length });
    } catch (error) {
        if (!error.status) console.error(error);
        reply(error.status ?? 500, { error: error.status ? error.message : "Something went wrong" });
    }
});

server.listen(4000, () => console.log("Ready"));
