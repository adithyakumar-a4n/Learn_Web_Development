export class Emitter {
    #listeners = new Map();

    on(name, listener) {
        if (!this.#listeners.has(name)) this.#listeners.set(name, new Set());
        // A wrapper, so that the same function can be added twice.
        const entry = (...values) => listener(...values);
        this.#listeners.get(name).add(entry);
        return () => this.#listeners.get(name).delete(entry);
    }

    once(name, listener) {
        const stop = this.on(name, (...values) => {
            stop();
            listener(...values);
        });
        return stop;
    }

    emit(name, ...values) {
        // A copy, because listeners may remove themselves while we go through them.
        for (const listener of [...this.#listeners.get(name) ?? []]) listener(...values);
    }
}
