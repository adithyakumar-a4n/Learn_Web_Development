import { createServer } from "node:http";
import { fileURLToPath } from "node:url";
import express from "express";

// The browser sends:   { "text": "Hello" }
// The server sends:    { "type": "history", "messages": [ … ] }
//                      { "type": "message", "message": { id, name, text, sent } }
//                      { "type": "online", "names": [ … ] }
//                      { "type": "too-fast" }
export function createChatServer({ history, messagesPerWindow = 10 }) {
    const app = express();
    app.use(express.static(fileURLToPath(new URL("../public", import.meta.url))));

    const server = createServer(app);
    // Step 2: accept WebSockets on /chat?name=…
    return server;
}
