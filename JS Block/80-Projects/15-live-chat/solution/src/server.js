import { createChatServer } from "./chat-server.js";
import { openHistory } from "./history.js";

const port = Number(process.env.PORT ?? 4000);
const history = openHistory(process.env.DATABASE_FILE ?? "chat.db");

createChatServer({ history }).listen(port, () => {
    console.log(`Open http://localhost:${port} in two windows`);
});
