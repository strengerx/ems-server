import { ZodError } from "zod";
import { error as errorResponse } from "../responses/apiResponse.js";

const validateBody = (schema) => (req, res, next) => {
    if (!req.body || Object.keys(req.body).length === 0) {
        return errorResponse(res, "Request body is required", 400, null, "ERR_BAD_REQUEST");
    }

    try {
        const parsed = schema.parse(req.body);
        req.validatedBody = parsed;
        return next();
    } catch (err) {
        if (err instanceof ZodError) {
            const issues = err.errors.map(e => ({ path: e.path.join('.'), message: e.message }));
            return errorResponse(res, "Validation failed", 400, issues, "ERR_VALIDATION");
        }
        return next(err);
    }
};

export default validateBody;
