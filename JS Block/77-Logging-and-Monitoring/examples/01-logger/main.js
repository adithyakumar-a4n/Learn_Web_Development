import { context, log } from "./logger.js";
import { saveOrder } from "./orders.js";

function handleRequest(requestId, dish) {
    return context.run({ requestId }, async () => {
        log.info("request started");
        await saveOrder(dish);
    });
}

await Promise.all([handleRequest("a1", "Dosa"), handleRequest("b2", "Idli")]);
