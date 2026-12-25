export async function loadUser(id, getData) {
    const user = await getData(id);
    if (!user) throw new Error("Not found");
    return user.name;
}
