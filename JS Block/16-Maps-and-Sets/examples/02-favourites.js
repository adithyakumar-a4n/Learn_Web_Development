const favourites = new Set();

function toggle(id) {
    if (favourites.has(id)) {
        favourites.delete(id);
    } else {
        favourites.add(id);
    }
}

toggle("tea");
toggle("dosa");
toggle("tea");
console.log([...favourites]);
