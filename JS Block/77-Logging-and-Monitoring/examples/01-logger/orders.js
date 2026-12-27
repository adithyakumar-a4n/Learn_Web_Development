import { log } from "./logger.js";

export async function saveOrder(dish) {
    await new Promise((resolve) => setTimeout(resolve, 10));
    log.info("order saved", { dish });
}
