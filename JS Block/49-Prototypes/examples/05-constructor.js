function Film(title) {
    this.title = title;
}

Film.prototype.describe = function () {
    return `Film: ${this.title}`;
};

console.log(new Film("Monsoon").describe());
