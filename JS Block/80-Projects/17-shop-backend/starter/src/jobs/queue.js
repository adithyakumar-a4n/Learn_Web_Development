// Step 5: a queue in PostgreSQL.

export async function addJob(client, kind, data, { delaySeconds = 0 } = {}) {
}

// Runs one job. Returns false if nothing is waiting.
export async function runNextJob(pool, handlers, { maxAttempts = 5, report = console.error } = {}) {
    return false;
}
