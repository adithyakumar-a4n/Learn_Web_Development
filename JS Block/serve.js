// A small web server for this course. Some browser features do not work in a file that you open
// with a double-click, so lessons from 19 onwards ask you to start it.
//
//   node serve.js          then open http://localhost:3000
//   node serve.js 8080     to use another port

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, ".."); // the folder with all the courses
const port = Number(process.argv[2] ?? 3000);

const TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".webmanifest": "application/manifest+json; charset=utf-8",
    ".md": "text/plain; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".webp": "image/webp",
    ".mp3": "audio/mpeg",
    ".mp4": "video/mp4",
    ".vtt": "text/vtt; charset=utf-8",
    ".wasm": "application/wasm",
};

function sendText(response, status, text) {
    response.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
    response.end(text);
}

const server = http.createServer((request, response) => {
    let address;
    try {
        address = decodeURIComponent(request.url.split("?")[0]);
    } catch {
        return sendText(response, 400, "This address is not valid.");
    }

    // Never send hidden files, or files from outside the course folder.
    const file = path.join(ROOT, address);
    const inside = path.relative(ROOT, file);
    const isHidden = inside.split(path.sep).some((part) => part.startsWith("."));
    if (isHidden || path.isAbsolute(inside) || address.includes("\0")) return sendText(response, 404, "Not found");

    fs.stat(file, (error, info) => {
        if (error) return sendText(response, 404, "Not found");

        if (info.isDirectory() && !address.endsWith("/")) {
            const folder = inside.split(path.sep).map(encodeURIComponent).join("/");
            response.writeHead(302, { Location: `/${folder}/` });
            return response.end();
        }

        const target = info.isDirectory() ? path.join(file, "index.html") : file;
        const stream = fs.createReadStream(target);
        stream.on("error", () => sendText(response, 404, "Not found"));
        stream.on("open", () => {
            const type = TYPES[path.extname(target).toLowerCase()] ?? "application/octet-stream";
            response.writeHead(200, { "Content-Type": type, "Cache-Control": "no-store" });
            stream.pipe(response);
        });
    });
});

server.on("error", (error) => {
    if (error.code === "EADDRINUSE") console.error(`Port ${port} is busy. Try: node serve.js ${port + 1}`);
    else console.error(error.message);
    process.exitCode = 1;
});

// 127.0.0.1 means that only this computer can open the pages.
server.listen(port, "127.0.0.1", () => {
    console.log(`Course: http://localhost:${port}/JS%20Block/`);
    console.log("Press Ctrl + C to stop.");
});
