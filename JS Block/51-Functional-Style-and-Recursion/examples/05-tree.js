const folder = {
    name: "photos",
    files: 2,
    folders: [
        { name: "2025", files: 10, folders: [] },
        { name: "2026", files: 5, folders: [{ name: "June", files: 3, folders: [] }] }
    ]
};

function countFiles(folder) {
    return folder.files + folder.folders.reduce((sum, inner) => sum + countFiles(inner), 0);
}

console.log(countFiles(folder));
