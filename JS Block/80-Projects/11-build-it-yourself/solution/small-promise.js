export class SmallPromise {
    #state = "pending";
    #value;
    #waiting = [];

    constructor(start) {
        let decided = false;

        const once = (action) => (value) => {
            if (decided) return;
            decided = true;
            action(value);
        };

        const reject = once((error) => this.#settle("rejected", error));
        const resolve = once((value) => {
            // Another promise decides for us. We take over its result.
            if (typeof value?.then === "function") {
                value.then(
                    (result) => this.#settle("fulfilled", result),
                    (error) => this.#settle("rejected", error)
                );
            } else {
                this.#settle("fulfilled", value);
            }
        });

        try {
            start(resolve, reject);
        } catch (error) {
            reject(error);
        }
    }

    #settle(state, value) {
        this.#state = state;
        this.#value = value;
        for (const action of this.#waiting) queueMicrotask(action);
        this.#waiting = [];
    }

    then(onFulfilled, onRejected) {
        return new SmallPromise((resolve, reject) => {
            const run = () => {
                const action = this.#state === "fulfilled" ? onFulfilled : onRejected;
                try {
                    if (typeof action === "function") resolve(action(this.#value));
                    else if (this.#state === "fulfilled") resolve(this.#value);
                    else reject(this.#value);
                } catch (error) {
                    reject(error);
                }
            };

            if (this.#state === "pending") this.#waiting.push(run);
            else queueMicrotask(run);
        });
    }

    catch(onRejected) {
        return this.then(undefined, onRejected);
    }
}
