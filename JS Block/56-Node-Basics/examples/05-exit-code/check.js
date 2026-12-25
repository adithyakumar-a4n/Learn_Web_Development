const files = process.argv.slice(2);

if (files.length === 0) {
    console.error("Usage: node check.js <file> …");
    process.exitCode = 1;
} else {
    console.log(`Checking ${files.length} files`);
}
