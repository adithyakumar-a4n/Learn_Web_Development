import { parseArgs } from "node:util";

const { values, positionals } = parseArgs({
    options: {
        city: { type: "string", short: "c", default: "Hyderabad" },
        verbose: { type: "boolean", short: "v", default: false }
    },
    allowPositionals: true
});

console.log(values.city, values.verbose, positionals);
