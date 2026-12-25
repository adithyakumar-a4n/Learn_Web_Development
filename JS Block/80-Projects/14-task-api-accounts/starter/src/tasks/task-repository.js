// SQLite stores true and false as 1 and 0.
const toTask = (row) => row && { ...row, done: row.done === 1 };
const COLUMNS = "id, text, done, created";

export function createTaskRepository(db) {
    const find = db.prepare(`SELECT ${COLUMNS} FROM tasks WHERE id = ?`);
    const create = db.prepare(`INSERT INTO tasks (text) VALUES (?) RETURNING ${COLUMNS}`);
    const remove = db.prepare("DELETE FROM tasks WHERE id = ?");

    // COALESCE keeps the old value when the new one is null.
    const update = db.prepare(`
        UPDATE tasks SET text = COALESCE(?, text), done = COALESCE(?, done)
        WHERE id = ? RETURNING ${COLUMNS}
    `);

    const FILTER = "WHERE (:done IS NULL OR done = :done)";
    const list = db.prepare(`SELECT ${COLUMNS} FROM tasks ${FILTER} ORDER BY id LIMIT :limit OFFSET :offset`);
    const count = db.prepare(`SELECT count(*) AS total FROM tasks ${FILTER}`);

    const toNumber = (value) => value === undefined ? null : Number(value);

    return {
        list({ done, limit, page }) {
            const filter = { done: toNumber(done) };
            return {
                data: list.all({ ...filter, limit, offset: (page - 1) * limit }).map(toTask),
                total: count.get(filter).total
            };
        },
        find: (id) => toTask(find.get(id)),
        create: ({ text }) => toTask(create.get(text)),
        update: (id, { text, done }) => toTask(update.get(text ?? null, toNumber(done), id)),
        remove: (id) => remove.run(id).changes > 0
    };
}
