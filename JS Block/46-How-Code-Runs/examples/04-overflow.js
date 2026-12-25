function again() {
    again();
}

try {
    again();
} catch (error) {
    console.log(error.name);
}
