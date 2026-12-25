export function map(list, action) {
    const result = [];
    for (let i = 0; i < list.length; i++) {
        result.push(action(list[i], i, list));
    }
    return result;
}
