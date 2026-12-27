export function debounce(action, delay) {
    let timer;

    function later(...values) {
        clearTimeout(timer);
        timer = setTimeout(() => action(...values), delay);
    }

    later.cancel = () => clearTimeout(timer);
    return later;
}
