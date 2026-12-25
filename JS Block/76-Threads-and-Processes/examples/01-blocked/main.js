import { monitorEventLoopDelay } from "node:perf_hooks";

const monitor = monitorEventLoopDelay({ resolution: 10 });
monitor.enable();
await new Promise((resolve) => setTimeout(resolve, 50));

const start = Date.now();
while (Date.now() - start < 300) {
    // a long calculation
}

await new Promise((resolve) => setTimeout(resolve, 50));
monitor.disable();

console.log("longest pause over 200 ms:", monitor.max / 1e6 > 200);
