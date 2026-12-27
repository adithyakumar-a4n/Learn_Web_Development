// SQLite stores true and false as 1 and 0.
const toTask = (row) => row && { ...row, done: row.done === 1 };
const COLUMNS = "id, text, done, created";

// Every query contains the user. A task of someone else looks like a missing task.
export function createTaskRepository(db) {
    const find = db.prepare(`SELECT ${COLUMNS} FROM tasks WHERE id = ? AND user_id = ?`);
    const create = db.prepare(`INSERT INTO tasks (user_id, text) VALUES (?, ?) RETURNING ${COLUMNS}`);
    const remove = db.prepare("DELETE FROM tasks WHERE id = ? AND user_id = ?");

    // COALESCE keeps the old value when the new one is null.
    const update = db.prepare(`
        UPDATE tasks SET text = COALESCE(?, text), done = COALESCE(?, done)
        WHERE id = ? AND user_id = ? RETURNING ${COLUMNS}
    `);

    const FILTER = "WHERE user_id = :userId AND (:done IS NULL OR done = :done)";
    const list = db.prepare(`SELECT ${COLUMNS} FROM tasks ${FILTER} ORDER BY id LIMIT :limit OFFSET :offset`);
    const count = db.prepare(`SELECT count(*) AS total FROM tasks ${FILTER}`);

    const toNumber = (value) => value === undefined ? null : Number(value);

    return {
        list(userId, { done, limit, page }) {
            const filter = { userId, done: toNumber(done) };
            return {
                data: list.all({ ...filter, limit, offset: (page - 1) * limit }).map(toTask),
                total: count.get(filter).total
            };
        },
        find: (userId, id) => toTask(find.get(id, userId)),
        create: (userId, { text }) => toTask(create.get(userId, text)),
        update: (userId, id, { text, done }) =>
            toTask(update.get(text ?? null, toNumber(done), id, userId)),
        remove: (userId, id) => remove.run(id, userId).changes > 0
    };
}
