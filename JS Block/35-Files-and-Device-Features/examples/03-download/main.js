const list = [{ name: "Rice", amount: 2 }, { name: "Milk", amount: 1 }];

function download(name, text, type) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const link = document.createElement("a");
    link.href = url;
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return url;
}

document.querySelector("button").addEventListener("click", () => {
    download("list.json", JSON.stringify(list, null, 4), "application/json");
});
