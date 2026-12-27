const pages = { 1: { items: ["a", "b"], next: 2 }, 2: { items: ["c"], next: null } };
const load = async (page) => pages[page];

async function* allItems() {
    let page = 1;
    while (page) {
        const { items, next } = await load(page);
        yield* items;
        page = next;
    }
}

async function main() {
    for await (const item of allItems()) console.log(item);
}

main();
