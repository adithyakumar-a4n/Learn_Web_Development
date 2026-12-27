import { readFileSync } from "node:fs";

try {
    readFileSync("/etc/passwd");
} catch (error) {
    console.log(error.code);
}
