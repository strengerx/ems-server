import { ZodError } from "zod";
import { error as errorResponse } from "../responses/apiResponse.js";
import { badRequest } from "../errors/httpErrors.js";

const formatZodIssues = (issues) => {
    return issues.map((issue) => ({
        field: issue.path.length ? issue.path.join(".") : "body",
        message: issue.message,
    }));
};

const validateBody = (schema) => {
    return (req, res, next) => {
        if (!req.body || Object.keys(req.body).length === 0) {
            return errorResponse(
                res,
                "Request body is required",
                400,
                null,
                "ERR_BAD_REQUEST"
            );
        }

        try {
            const parsed = schema.parse(req.body);

            // Store validated & sanitized data
            req.validatedBody = parsed;

            return next();
        } catch (err) {
            if (err instanceof ZodError) {
                return errorResponse(
                    res,
                    "Validation failed",
                    400,
                    formatZodIssues(err.issues),
                    "ERR_VALIDATION"
                );
            }

            return next(err);
        }
    };
};

export default validateBody;