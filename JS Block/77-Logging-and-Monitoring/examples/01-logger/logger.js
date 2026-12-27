import { AsyncLocalStorage } from "node:async_hooks";

export const context = new AsyncLocalStorage();

function write(level, message, details = {}) {
    console.log(JSON.stringify({ level, message, ...context.getStore(), ...details }));
}

export const log = {
    info: (message, details) => write("info", message, details),
    error: (message, details) => write("error", message, details)
};
