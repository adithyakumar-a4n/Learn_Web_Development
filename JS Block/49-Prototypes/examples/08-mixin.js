const WithTime = (Base) => class extends Base {
    created = 2026;
};

class Note {
    text = "Buy rice";
}

console.log(new (WithTime(Note))().created);
