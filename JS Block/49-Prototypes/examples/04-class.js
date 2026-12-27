class Film {
    constructor(title) {
        this.title = title;
    }

    describe() {
        return `Film: ${this.title}`;
    }
}

const film = new Film("Blue Hour");

console.log(typeof Film);
console.log(Object.getPrototypeOf(film) === Film.prototype);
console.log(Object.hasOwn(film, "title"), Object.hasOwn(film, "describe"));
