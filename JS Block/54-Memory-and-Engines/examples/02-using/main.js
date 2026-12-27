function openFile(name) {
    console.log(`open ${name}`);
    return {
        read: () => `content of ${name}`,
        [Symbol.dispose]() {
            console.log(`close ${name}`);
        }
    };
}

{
    using file = openFile("menu.txt");
    console.log(file.read());
}

console.log("after the block");
