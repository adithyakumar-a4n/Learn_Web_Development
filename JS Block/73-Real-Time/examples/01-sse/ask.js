const controller = new AbortController();
const response = await fetch("http://localhost:4000/events", { signal: controller.signal });
const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();

console.log((await reader.read()).value.trim());
await fetch("http://localhost:4000/orders", { method: "POST" });
console.log((await reader.read()).value.trim());

controller.abort();
