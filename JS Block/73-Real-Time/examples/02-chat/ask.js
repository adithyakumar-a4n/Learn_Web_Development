function connect(name) {
    const socket = new WebSocket("ws://localhost:4000");
    socket.addEventListener("message", (event) => {
        const { name: from, text } = JSON.parse(event.data);
        console.log(`${name} sees: ${from}: ${text}`);
    });
    return new Promise((resolve) => socket.addEventListener("open", () => resolve(socket)));
}

const phone = await connect("phone");
const laptop = await connect("laptop");

phone.send(JSON.stringify({ name: "Adithya", text: "Hello!" }));
phone.send("nonsense");

await new Promise((resolve) => setTimeout(resolve, 200));
phone.close();
laptop.close();
