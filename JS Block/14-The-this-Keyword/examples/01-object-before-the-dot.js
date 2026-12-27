const film = {
    title: "Night Market",
    minutes: 112,
    describe() {
        return `${this.title} lasts ${this.minutes} minutes.`;
    },
};

console.log(film.describe());
