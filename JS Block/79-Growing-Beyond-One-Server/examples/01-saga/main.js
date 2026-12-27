import { runSaga } from "./saga.js";

const result = await runSaga([
    {
        run: async () => console.log("reserve the table"),
        undo: async () => console.log("release the table")
    },
    {
        run: async () => console.log("take the payment"),
        undo: async () => console.log("return the payment")
    },
    {
        run: async () => { throw new Error("the kitchen is closed"); },
        undo: async () => {}
    }
]);

console.log(result);
