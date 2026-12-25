export const FOLDERS = {
    Pictures: [".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg"],
    Documents: [".pdf", ".txt", ".md", ".docx", ".xlsx"],
    Music: [".mp3", ".wav", ".flac"],
    Videos: [".mp4", ".mov", ".mkv"],
    Archives: [".zip", ".7z", ".gz"]
};

// Moves the files directly inside the folder. Hidden files and folders stay.
// Returns a list of { from, to } with paths relative to the folder.
export async function organise(folder, { dryRun = false } = {}) {
    return [];
}

// Takes back the last run and returns the number of files.
export async function undo(folder) {
}
