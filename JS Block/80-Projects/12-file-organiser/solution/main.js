import path from "node:path";
import { parseArgs } from "node:util";
import { organise, undo } from "./organise.js";

const USAGE = "Usage: node main.js <folder> [--dry-run] [--undo]";

function readArguments() {
    const { values, positionals } = parseArgs({
        options: {
            "dry-run": { type: "boolean", default: false },
            undo: { type: "boolean", default: false }
        },
        allowPositionals: true
    });
    if (positionals.length !== 1) throw new Error("Please name exactly one folder");
    return { folder: path.resolve(positionals[0]), dryRun: values["dry-run"], takeBack: values.undo };
}

try {
    const { folder, dryRun, takeBack } = readArguments();

    if (takeBack) {
        console.log(`${await undo(folder)} files are back in ${folder}`);
    } else {
        const moves = await organise(folder, { dryRun });
        for (const { from, to } of moves) console.log(`${from} -> ${to}`);
        console.log(`${moves.length} files ${dryRun ? "would be moved" : "moved"}`);
    }
} catch (error) {
    console.error(error.code === "ENOENT" ? "This folder does not exist" : error.message);
    console.error(USAGE);
    process.exitCode = 1;
}
