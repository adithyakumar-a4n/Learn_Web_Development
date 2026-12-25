import { mkdir, readdir, readFile, rename, rm, rmdir, writeFile } from "node:fs/promises";
import path from "node:path";

export const FOLDERS = {
    Pictures: [".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg"],
    Documents: [".pdf", ".txt", ".md", ".docx", ".xlsx"],
    Music: [".mp3", ".wav", ".flac"],
    Videos: [".mp4", ".mov", ".mkv"],
    Archives: [".zip", ".7z", ".gz"]
};

const JOURNAL = ".organiser.json";

function getFolder(name) {
    const ending = path.extname(name).toLowerCase();
    const found = Object.entries(FOLDERS).find(([, endings]) => endings.includes(ending));
    return found?.[0] ?? "Other";
}

async function listNames(folder) {
    try {
        return await readdir(folder);
    } catch (error) {
        if (error.code === "ENOENT") return [];
        throw error;
    }
}

// "notes.txt" becomes "notes (1).txt" if the name is taken.
// Windows and macOS do not distinguish upper and lower case, so compare in lower case.
function findFreeName(name, taken) {
    const { name: base, ext } = path.parse(name);
    let candidate = name;
    for (let number = 1; taken.has(candidate.toLowerCase()); number++) {
        candidate = `${base} (${number})${ext}`;
    }
    taken.add(candidate.toLowerCase());
    return candidate;
}

async function planMoves(folder) {
    const moves = [];
    const takenIn = new Map();

    for (const entry of await readdir(folder, { withFileTypes: true })) {
        if (!entry.isFile() || entry.name.startsWith(".")) continue;

        const target = getFolder(entry.name);
        if (!takenIn.has(target)) {
            const names = await listNames(path.join(folder, target));
            takenIn.set(target, new Set(names.map((name) => name.toLowerCase())));
        }
        moves.push({ from: entry.name, to: path.join(target, findFreeName(entry.name, takenIn.get(target))) });
    }
    return moves;
}

const saveJournal = (folder, moves) =>
    writeFile(path.join(folder, JOURNAL), JSON.stringify(moves, null, 4));

export async function organise(folder, { dryRun = false } = {}) {
    const moves = await planMoves(folder);
    if (dryRun || moves.length === 0) return moves;

    // Write the journal first. If the program stops halfway, undo still knows everything.
    await saveJournal(folder, moves);
    for (const { from, to } of moves) {
        await mkdir(path.join(folder, path.dirname(to)), { recursive: true });
        await rename(path.join(folder, from), path.join(folder, to));
    }
    return moves;
}

export async function undo(folder) {
    let moves;
    try {
        moves = JSON.parse(await readFile(path.join(folder, JOURNAL), "utf8"));
    } catch (error) {
        if (error.code === "ENOENT") throw new Error("There is nothing to undo");
        throw error;
    }

    const names = new Set(await readdir(folder));
    let count = 0;
    for (const { from, to } of moves) {
        if (names.has(from)) continue; // was never moved, or there is a new file with this name
        try {
            await rename(path.join(folder, to), path.join(folder, from));
            count++;
        } catch (error) {
            if (error.code !== "ENOENT") throw error; // the file was deleted meanwhile
        }
    }

    for (const target of new Set(moves.map(({ to }) => path.dirname(to)))) {
        try {
            await rmdir(path.join(folder, target)); // works only for empty folders
        } catch (error) {
            if (!["ENOTEMPTY", "ENOENT", "EEXIST"].includes(error.code)) throw error;
        }
    }
    await rm(path.join(folder, JOURNAL));
    return count;
}
