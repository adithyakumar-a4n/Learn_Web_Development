const answers = { tea: 80, teapot: 20 };
let shown;

async function load(word) {
    await new Promise((resolve) => setTimeout(resolve, answers[word]));
    return `Results for ${word}`;
}

async function search(word) {
    shown = await load(word);
}

async function main() {
    await Promise.all([search("tea"), search("teapot")]);
    console.log(shown);
}

main();
