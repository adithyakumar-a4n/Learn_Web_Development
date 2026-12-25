const [name = "world", ...others] = process.argv.slice(2);

console.log(`Hello, ${name}!`);
if (others.length > 0) console.log(`And ${others.length} more`);
