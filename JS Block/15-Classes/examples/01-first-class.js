class Film {
    constructor(title, minutes) {
        this.title = title;
        this.minutes = minutes;
    }

    describe() {
        return `${this.title} lasts ${this.minutes} minutes.`;
    }
}

const first = new Film("Night Market", 112);
const second = new Film("Blue Hour", 95);

console.log(first.describe());
console.log(second.describe());
