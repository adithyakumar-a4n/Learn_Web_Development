// A small version of Promise. Begin with one test at a time.
// Useful: queueMicrotask(action) runs an action after the current code.
export class SmallPromise {
    #state = "pending"; // then "fulfilled" or "rejected"
    #value;
    #waiting = [];      // functions that wait for the result

    constructor(start) {
    }

    // Always returns a new SmallPromise.
    then(onFulfilled, onRejected) {
    }

    catch(onRejected) {
    }
}
