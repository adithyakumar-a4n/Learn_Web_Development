export async function runSaga(steps) {
    const undo = [];
    try {
        for (const step of steps) {
            await step.run();
            undo.unshift(step);
        }
        return "completed";
    } catch (error) {
        console.log(`failed: ${error.message}`);
        for (const step of undo) await step.undo();
        return "undone";
    }
}
