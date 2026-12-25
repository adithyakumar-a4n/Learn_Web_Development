import { WebSocketServer, WebSocket } from "ws";

const server = new WebSocketServer({ port: 4000, maxPayload: 10_000 });

function readMessage(data) {
    try {
        const { name, text } = JSON.parse(data);
        if (typeof name !== "string" || typeof text !== "string" || text.trim() === "") return null;
        return { name: name.slice(0, 30), text: text.trim().slice(0, 500) };
    } catch {
        return null;
    }
}

server.on("connection", (socket) => {
    socket.on("error", console.error);

    socket.on("message", (data) => {
        const message = readMessage(data);
        if (!message) return;
        for (const client of server.clients) {
            if (client.readyState === WebSocket.OPEN) client.send(JSON.stringify(message));
        }
    });
});

server.on("listening", () => console.log("Chat on ws://localhost:4000"));
