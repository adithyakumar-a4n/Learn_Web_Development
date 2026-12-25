// Step 6: what the worker does for each kind of job.
export function createHandlers({ sendEmail }) {
    return {
        "send-confirmation": async ({ orderId }, client) => {},
        "cancel-unpaid": async ({ orderId }, client) => {}
    };
}
