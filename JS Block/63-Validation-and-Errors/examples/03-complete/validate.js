import { z } from "zod";
import { HttpError } from "./errors.js";

export const validate = (schema) => (request, response, next) => {
    const result = schema.safeParse(request.body);
    if (!result.success) {
        const { fieldErrors } = z.flattenError(result.error);
        throw new HttpError(422, "Please check the fields.", fieldErrors);
    }
    request.body = result.data;
    next();
};
