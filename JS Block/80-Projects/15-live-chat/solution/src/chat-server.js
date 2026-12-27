import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import express from "express";
import { WebSocket, WebSocketServer } from "ws";

const WINDOW_MS = 10_000;
const HEARTBEAT_MS = 30_000;

function readText(data) {
    try {
        const text = JSON.parse(data)?.text;
        return typeof text === "string" ? text.trim().slice(0, 500) : "";
    } catch {
        return "";
    }
}

// CORS does not protect WebSockets. Without this check, any website could connect.
function isAllowedOrigin({ headers }) {
    if (!headers.origin) return true; // not a browser
    return URL.parse(headers.origin)?.host === headers.host;
}

export function createChatServer({ history, messagesPerWindow = 10 }) {
    const app = express();
    app.disable("x-powered-by");
    app.use(express.static(fileURLToPath(new URL("../public", import.meta.url))));

    const server = createServer(app);
    const sockets = new WebSocketServer({ noServer: true, maxPayload: 10_000 });

    const send = (socket, event) => {
        if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify(event));
    };
    const sendToAll = (event) => sockets.clients.forEach((socket) => send(socket, event));

    function announceOnline() {
        const open = [...sockets.clients].filter((socket) => socket.readyState === WebSocket.OPEN);
        const names = [...new Set(open.map((socket) => socket.name))].sort();
        sendToAll({ type: "online", names });
    }

    server.on("upgrade", (request, socket, head) => {
        const url = URL.parse(request.url, "http://localhost");
        const name = url?.searchParams.get("name")?.trim().slice(0, 30);

        if (url?.pathname !== "/chat" || !name || !isAllowedOrigin(request)) {
            socket.end("HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n");
            return;
        }
        sockets.handleUpgrade(request, socket, head, (client) => {
            client.name = name;
            sockets.emit("connection", client);
        });
    });

    sockets.on("connection", (socket) => {
        let sentInWindow = 0;
        let windowEnds = 0;

        socket.isAlive = true;
        socket.on("pong", () => { socket.isAlive = true; });
        socket.on("error", (error) => console.error(error.message));
        socket.on("close", announceOnline);

        socket.on("message", (data) => {
            const text = readText(data);
            if (!text) return;

            if (Date.now() >= windowEnds) {
                sentInWindow = 0;
                windowEnds = Date.now() + WINDOW_MS;
            }
            sentInWindow++;
            if (sentInWindow > messagesPerWindow) return send(socket, { type: "too-fast" });

            sendToAll({ type: "message", message: history.add(socket.name, text) });
        });

        send(socket, { type: "history", messages: history.latest() });
        announceOnline();
    });

    // A phone without a signal says no goodbye. Whoever misses a ping is removed.
    const heartbeat = setInterval(() => {
        for (const socket of sockets.clients) {
            if (!socket.isAlive) {
                socket.terminate();
                continue;
            }
            socket.isAlive = false;
            socket.ping();
        }
    }, HEARTBEAT_MS);
    server.on("close", () => clearInterval(heartbeat));

    return server;
}
