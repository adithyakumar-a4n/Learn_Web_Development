const SORTABLE = ["name", "price"];

export function listDishes(dishes, query) {
    const limit = Math.min(Math.max(Number.parseInt(query.limit) || 20, 1), 100);
    const page = Math.max(Number.parseInt(query.page) || 1, 1);
    const sort = SORTABLE.includes(query.sort) ? query.sort : "name";

    const found = dishes
        .filter((dish) => !query.type || dish.type === query.type)
        .toSorted((a, b) => a[sort] < b[sort] ? -1 : a[sort] > b[sort] ? 1 : 0);

    return {
        data: found.slice((page - 1) * limit, page * limit),
        page,
        pages: Math.ceil(found.length / limit),
        total: found.length
    };
}
