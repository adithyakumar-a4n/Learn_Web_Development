function load(text) {
    console.log("Loading…");
    try {
        return JSON.parse(text);
    } catch {
        return null;
    } finally {
        console.log("Loading message hidden");
    }
}

console.log(load("[1, 2]"));
console.log(load("oops"));
