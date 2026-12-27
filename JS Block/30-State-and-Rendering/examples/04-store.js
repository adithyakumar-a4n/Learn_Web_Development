function createStore(state) {
    const listeners = new Set();

    return {
        get: () => state,
        set(changes) {
            state = { ...state, ...changes };
            for (const listener of listeners) listener(state);
        },
        subscribe(listener) {
            listeners.add(listener);
            return () => listeners.delete(listener);
        }
    };
}

const store = createStore({ items: 0, city: "Hyderabad" });
const stop = store.subscribe((state) => console.log(state.items));

store.set({ items: 1 });
store.set({ items: 2 });
stop();
store.set({ items: 3 });
console.log(store.get());
