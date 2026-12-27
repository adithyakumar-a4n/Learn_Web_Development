import { cancelUnpaidOrder, findOrder } from "../orders/order-service.js";

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

export function createHandlers({ sendEmail }) {
    return {
        "send-confirmation": async ({ orderId }, client) => {
            const { email, total } = await findOrder(client, orderId);
            // If the program stops right after sending, the job runs again.
            // A good email service recognises the key and does not send twice.
            await sendEmail({
                key: `confirmation-${orderId}`,
                to: email,
                subject: `Your order ${orderId}`,
                text: `Thank you! We received ${rupees.format(total / 100)}.`
            });
        },
        "cancel-unpaid": ({ orderId }, client) => cancelUnpaidOrder(client, orderId)
    };
}
