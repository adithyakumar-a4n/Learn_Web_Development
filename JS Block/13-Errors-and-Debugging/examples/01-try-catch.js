const text = "{ name: Adithya }";

try {
    const user = JSON.parse(text);
    console.log(user.name);
} catch (error) {
    console.log("The data could not be read.");
    console.log(error.name);
}

console.log("The program continues.");
