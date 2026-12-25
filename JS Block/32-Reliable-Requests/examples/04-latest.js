const answers = { tea: 80, teapot: 20 };
let shown;
let current;

async function load(word, signal) {
    await new Promise((resolve) => setTimeout(resolve, answers[word]));
    signal.throwIfAborted();
    return `Results for ${word}`;
}

async function search(word) {
    current?.abort();
    current = new AbortController();

    try {
        shown = await load(word, current.signal);
    } catch (error) {
        if (error.name !== "AbortError") throw error;
    }
}

async function main() {
    await Promise.all([search("tea"), search("teapot")]);
    console.log(shown);
}

main();
