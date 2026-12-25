import { z } from "zod";

const Config = z.object({
    PORT: z.coerce.number().int().min(0).max(65535).default(4000),
    DATABASE_FILE: z.string().min(1).default("data/tasks.db"),
    TRUSTED_PROXIES: z.coerce.number().int().min(0).default(0)
});

// The program stops at the start, not at three in the morning.
export function readConfig(env = process.env) {
    const result = Config.safeParse(env);
    if (!result.success) throw new Error(`The configuration is wrong.\n${z.prettifyError(result.error)}`);
    return result.data;
}
