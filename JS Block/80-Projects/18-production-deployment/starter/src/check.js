import { flattenError } from "zod";
import { HttpError } from "./errors.js";

// Returns the checked data, or throws an error that the visitor can understand.
export function check(schema, input) {
    const result = schema.safeParse(input);
    if (result.success) return result.data;
    const { fieldErrors, formErrors } = flattenError(result.error);
    throw new HttpError(422, formErrors[0] ?? "Please check the fields.", fieldErrors);
}
