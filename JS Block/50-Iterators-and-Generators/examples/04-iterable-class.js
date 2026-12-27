class Playlist {
    #songs = [];

    add(song) {
        this.#songs.push(song);
        return this;
    }

    *[Symbol.iterator]() {
        yield* this.#songs;
    }
}

const playlist = new Playlist().add("Naatu Naatu").add("Jai Ho");

console.log([...playlist]);
const [first] = playlist;
console.log(first);
