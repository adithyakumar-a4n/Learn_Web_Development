const pipe = (...steps) => (value) => steps.reduce((result, step) => step(result), value);

const toSlug = pipe(
    (text) => text.trim(),
    (text) => text.toLowerCase(),
    (text) => text.replaceAll(" ", "-")
);

console.log(toSlug("  Masala Dosa Special "));
