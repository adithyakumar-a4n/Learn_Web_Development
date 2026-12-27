const WORDS_PER_MINUTE = 200;

export function findWords(text) {
    return text.toLowerCase().match(/\p{L}+(?:['’]\p{L}+)*/gu) ?? [];
}

export function countWords(words) {
    const counts = new Map();
    for (const word of words) counts.set(word, (counts.get(word) ?? 0) + 1);
    return counts;
}

function findTopWords(counts, limit) {
    return [...counts]
        .sort(([wordA, countA], [wordB, countB]) => countB - countA || wordA.localeCompare(wordB))
        .slice(0, limit);
}

export function analyse(text) {
    if (typeof text !== "string") throw new TypeError("analyse needs a text");

    const words = findWords(text);
    const counts = countWords(words);

    return {
        words: words.length,
        uniqueWords: counts.size,
        sentences: (text.match(/[^.!?\s][^.!?]*/g) ?? []).length,
        lines: text.trim() === "" ? 0 : text.trim().split("\n").length,
        longestWord: words.reduce((longest, word) => word.length > longest.length ? word : longest, ""),
        minutesToRead: Math.ceil(words.length / WORDS_PER_MINUTE),
        topWords: findTopWords(counts, 5)
    };
}
