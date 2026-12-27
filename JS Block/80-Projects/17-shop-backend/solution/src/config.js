import path from "node:path";
import { z } from "zod";

const Config = z.object({
    PORT: z.coerce.number().int().default(4000),
    DATABASE_URL: z.string().min(1),
    ADMIN_TOKEN: z.string().min(32),
    WEBHOOK_SECRET: z.string().min(32),
    UPLOADS: z.string().default("uploads")
});

export function readConfig(env = process.env) {
    const result = Config.safeParse(env);
    if (!result.success) throw new Error(`Please check your .env file.\n${z.prettifyError(result.error)}`);
    return { ...result.data, UPLOADS: path.resolve(result.data.UPLOADS) };
}
