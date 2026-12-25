import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";

const context = new AsyncLocalStorage();

function write(level, message, details) {
    const line = { time: new Date().toISOString(), level, message, ...context.getStore(), ...details };
    console.log(JSON.stringify(line));
}

export const log = {
    info: (message, details) => write("info", message, details),
    error: (message, details) => write("error", message, details)
};

// Writes one line per request. Bodies, cookies and emails never appear here.
export function logRequests(request, response, next) {
    const requestId = randomUUID();
    const start = performance.now();
    const path = request.path;
    response.set("X-Request-Id", requestId);

    context.run({ requestId }, () => {
        response.on("finish", AsyncLocalStorage.bind(() => log.info("request", {
            method: request.method,
            path,
            status: response.statusCode,
            ms: Math.round(performance.now() - start)
        })));
        next();
    });
}
