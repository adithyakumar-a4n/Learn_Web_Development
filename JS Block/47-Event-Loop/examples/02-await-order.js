async function load() {
    console.log("2: before await");
    await null;
    console.log("4: after await");
}

console.log("1: start");
load();
console.log("3: end");
