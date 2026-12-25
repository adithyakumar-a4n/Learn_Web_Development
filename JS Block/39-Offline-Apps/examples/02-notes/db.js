function finished(request) {
    return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

function openDatabase() {
    const request = indexedDB.open("notes-example", 1);

    request.onupgradeneeded = () => {
        request.result.createObjectStore("notes", { keyPath: "id", autoIncrement: true });
    };

    return finished(request);
}

const database = await openDatabase();

function store(mode) {
    return database.transaction("notes", mode).objectStore("notes");
}

export const allNotes = () => finished(store("readonly").getAll());
export const addNote = (text) => finished(store("readwrite").add({ text, created: new Date() }));
export const removeNote = (id) => finished(store("readwrite").delete(id));
