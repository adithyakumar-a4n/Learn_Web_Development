// Topic search on the Revise page: show matching topics as links to the right part of a lesson.
// Without JavaScript, the search box stays hidden and the whole index stays visible.
const search = document.querySelector("#search");
const count = document.querySelector("#count");
const results = document.querySelector("#results");
const groups = [...document.querySelectorAll(".index")];

// Words people add to a search that a topic does not need to contain. They still help the order.
const EXTRA = new Set(["how", "to", "do", "i", "the", "a", "an", "in", "is", "what", "tag", "tags", "element", "elements", "attribute", "property"]);

// British and American spelling find the same topics.
function simplify(text) {
    return text.toLowerCase().replaceAll("colour", "color").replaceAll("centre", "center").replaceAll("grey", "gray");
}

function split(text) {
    return text.split(/[^a-z0-9-]+/).filter(Boolean);
}

// "03-Text-Elements/index.html#headings" becomes ["Lesson 3", "Text Elements"].
function readLesson(href) {
    const [, number, name] = href.match(/^(\d+)-([^/]+)/);
    return [`Lesson ${Number(number)}`, name.replaceAll("-", " ")];
}

// One result: a link with the topic, what to remember and the lesson it opens.
function makeTopic(href, topicNodes, noteNodes, lesson, group = "") {
    const name = document.createElement("strong");
    name.append(...topicNodes);
    const note = document.createElement("span");
    note.append(...noteNodes);
    const place = document.createElement("small");
    place.textContent = lesson;

    const link = document.createElement("a");
    link.href = href;
    link.append(name, " ", note, " ", place);
    const item = document.createElement("li");
    item.append(link);

    const title = simplify(name.textContent);
    const text = simplify(`${link.textContent} ${group}`);
    return { item, title, titleWords: split(title), text, textWords: split(text) };
}

// Every table row becomes one result. The tables stay the only place to edit topics.
function readRow(row) {
    const [topic, detail] = row.cells;
    const href = row.querySelector("a").getAttribute("href");
    const group = row.closest(".index")?.querySelector("h3").textContent;
    const note = group ? detail.cloneNode(true).childNodes : [`Use: ${detail.textContent}`];
    return makeTopic(href, topic.cloneNode(true).childNodes, note, readLesson(href).join(": "), group);
}

const rows = [...document.querySelectorAll(".index tbody tr, .tools tbody tr")];

// Every lesson in the tables is a result too, before its topics.
const lessons = new Set(rows.map((row) => row.querySelector("a").getAttribute("href").split("#")[0]));

const topics = [
    ...[...lessons].map((href) => {
        const [number, name] = readLesson(href);
        return makeTopic(href, [name], ["The whole lesson"], number);
    }),
    ...rows.map(readRow),
];

// One letter must start a word, so that "a" or "p" does not match everything.
function matches(topic, word) {
    return word.length === 1 && /[a-z0-9]/.test(word)
        ? topic.textWords.some((other) => other.startsWith(word))
        : topic.text.includes(word);
}

// A match in the topic's name is better than a match in its description.
function score(topic, words) {
    let total = 0;
    for (const word of words) {
        const plain = split(word).join(" ");
        if (plain && topic.titleWords.includes(plain)) total += 3;
        else if (plain && topic.titleWords.some((other) => other.startsWith(plain))) total += 2;
        else if (topic.title.includes(word)) total += 1;
    }
    return total;
}

function find(words) {
    const useful = words.filter((word) => !EXTRA.has(word));
    const needed = useful.length > 0 ? useful : words;
    return topics
        .filter((topic) => needed.every((word) => matches(topic, word)))
        .sort((a, b) => score(b, words) - score(a, words));
}

function showResults() {
    const words = simplify(search.value).split(/\s+/).filter(Boolean);
    const searching = words.length > 0;
    const found = searching ? find(words) : [];

    results.replaceChildren(...found.map((topic) => topic.item));
    results.hidden = found.length === 0;
    for (const group of groups) group.hidden = searching;

    if (!searching) count.textContent = "";
    else if (found.length === 0) count.textContent = "Nothing found. Try another word, or a shorter one.";
    else count.textContent = found.length === 1 ? "1 topic found" : `${found.length} topics found`;
}

search.addEventListener("input", showResults);

// Remember the search, so that the Back button returns to the same results.
results.addEventListener("click", () => history.replaceState({ search: search.value }, ""));

search.addEventListener("keydown", (event) => {
    const first = results.querySelector("a");
    if (event.isComposing || !first) return;
    if (event.key === "Enter") {
        event.preventDefault();
        first.click();
    } else if (event.key === "ArrowDown") {
        event.preventDefault();
        first.focus();
    }
});

results.addEventListener("keydown", (event) => {
    const links = [...results.querySelectorAll("a")];
    const place = links.indexOf(document.activeElement);
    if (event.key === "ArrowDown") {
        event.preventDefault();
        links[Math.min(place + 1, links.length - 1)].focus();
    } else if (event.key === "ArrowUp") {
        event.preventDefault();
        (links[place - 1] ?? search).focus();
    } else if (event.key === "Escape") {
        search.focus();
    }
});

document.querySelector("#search-box").hidden = false;
search.value = history.state?.search ?? "";
showResults();
