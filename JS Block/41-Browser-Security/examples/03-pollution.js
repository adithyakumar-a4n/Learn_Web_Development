function merge(target, source) {
    for (const key of Object.keys(source)) {
        if (typeof source[key] === "object") {
            target[key] ??= {};
            merge(target[key], source[key]);
        } else {
            target[key] = source[key];
        }
    }
}

merge({}, JSON.parse(`{ "__proto__": { "isAdmin": true } }`));
console.log({}.isAdmin);
delete Object.prototype.isAdmin;
