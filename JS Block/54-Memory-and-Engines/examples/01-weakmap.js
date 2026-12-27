const visits = new WeakMap();

function visit(page) {
    visits.set(page, (visits.get(page) ?? 0) + 1);
    return visits.get(page);
}

let home = { title: "Home" };
visit(home);
console.log(visit(home));

home = null; // the entry can now disappear too
