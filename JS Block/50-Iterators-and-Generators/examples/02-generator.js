function* menu() {
    console.log("(preparing)");
    yield "Idli";
    yield "Dosa";
    console.log("(finished)");
}

for (const dish of menu()) {
    console.log(dish);
}
