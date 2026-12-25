import { execFile, spawn } from "node:child_process";
import { once } from "node:events";
import { promisify } from "node:util";

const run = promisify(execFile);

const { stdout } = await run(process.execPath, ["-p", "6 * 7"], { timeout: 5000 });
console.log(stdout.trim());

const child = spawn(process.execPath, ["-e", "console.log('piece by piece'); process.exitCode = 3"]);
child.stdout.on("data", (data) => console.log(data.toString().trim()));

const [code] = await once(child, "close");
console.log("exit code:", code);
