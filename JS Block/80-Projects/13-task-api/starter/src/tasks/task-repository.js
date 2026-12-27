// Step 2: the only file that knows SQL. Use placeholders for every value.
export function createTaskRepository(db) {
    return {
        list({ done, limit, page }) {},   // { data, total }
        find(id) {},
        create({ text }) {},
        update(id, changes) {},
        remove(id) {}                     // true or false
    };
}
