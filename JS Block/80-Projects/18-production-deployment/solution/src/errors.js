import { log } from "./logger.js";

export class HttpError extends Error {
    constructor(status, message, fields) {
        super(message);
        this.status = status;
        this.fields = fields;
    }
}

export function notFound(request, response) {
    response.status(404).json({ error: { message: "This address does not exist." } });
}

// Express recognises an error handler by its four parameters.
export function handleError(error, request, response, next) {
    if (response.headersSent) return next(error);

    const expected = error.status >= 400 && error.status < 500;
    if (!expected) log.error(error.message, { stack: error.stack });

    // express.json() reports broken or too large bodies with a status and a type.
    const message = error.type === "entity.parse.failed" ? "The body is not valid JSON." : error.message;
    response.status(expected ? error.status : 500).json({
        error: expected ? { message, fields: error.fields } : { message: "Something went wrong." }
    });
}
