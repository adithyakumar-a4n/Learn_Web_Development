const joinForm = document.querySelector("#join");
const writeForm = document.querySelector("#write");
const room = document.querySelector("#room");
const list = document.querySelector("#messages");
const online = document.querySelector("#online");
const status = document.querySelector("#status");
const nameInput = document.querySelector("#name");
const textInput = document.querySelector("#text");
const sendButton = writeForm.querySelector("button");

const time = new Intl.DateTimeFormat("en-IN", { timeStyle: "short" });

let socket;
let myName;
let attempts = 0;

function createMessage({ name, text, sent }) {
    const item = document.createElement("li");
    item.classList.toggle("mine", name === myName);

    const author = document.createElement("strong");
    author.textContent = name;
    const clock = document.createElement("time");
    clock.dateTime = sent;
    clock.textContent = time.format(new Date(sent));
    const paragraph = document.createElement("p");
    paragraph.textContent = text; // never innerHTML: strangers write this text

    item.append(author, clock, paragraph);
    return item;
}

function scrollToEnd() {
    list.scrollTop = list.scrollHeight;
}

const handlers = {
    history({ messages }) {
        list.replaceChildren(...messages.map(createMessage));
        scrollToEnd();
    },
    message({ message }) {
        // Do not pull somebody down who is reading older messages.
        const isAtEnd = list.scrollHeight - list.scrollTop - list.clientHeight < 60;
        list.append(createMessage(message));
        if (isAtEnd || message.name === myName) scrollToEnd();
    },
    online({ names }) {
        online.textContent = `Online: ${names.join(", ")}`;
    },
    "too-fast"() {
        status.textContent = "Too many messages. Please wait a few seconds.";
    }
};

function connect() {
    const address = new URL(`/chat?name=${encodeURIComponent(myName)}`, location.href);
    address.protocol = location.protocol === "https:" ? "wss:" : "ws:";
    socket = new WebSocket(address);

    socket.addEventListener("open", () => {
        attempts = 0;
        status.textContent = "";
        sendButton.disabled = false;
    });

    socket.addEventListener("message", ({ data }) => {
        const event = JSON.parse(data);
        handlers[event.type]?.(event);
    });

    socket.addEventListener("close", () => {
        sendButton.disabled = true;
        status.textContent = "Not connected. Trying again…";
        // 1, 2, 4 … at most 30 seconds, and not everybody at the same moment
        const wait = Math.min(1000 * 2 ** attempts, 30_000) * (0.5 + Math.random() / 2);
        attempts++;
        setTimeout(connect, wait);
    });
}

joinForm.addEventListener("submit", (event) => {
    event.preventDefault();
    myName = nameInput.value.trim();
    if (!myName) return;
    joinForm.hidden = true;
    room.hidden = false;
    textInput.focus();
    connect();
});

writeForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = textInput.value.trim();
    if (!text || socket.readyState !== WebSocket.OPEN) return;
    status.textContent = "";
    socket.send(JSON.stringify({ text }));
    textInput.value = "";
});
