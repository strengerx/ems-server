import catchAsync from "../../utils/catchAsync.js";
import { created, success } from "../../responses/apiResponse.js";
import { registerEmployee, loginEmployee } from "./auth.service.js";
import pick from "../../utils/pick.js";

export const register = catchAsync(async (req, res) => {
    const parsed = req.validatedBody;
    const { token, employee } = await registerEmployee(parsed);
    const safeEmployee = pick(employee, ["_id", "name", "email", "createdAt"]);
    return created(res, { token, employee: safeEmployee }, "Account created");
});

export const authenticate = catchAsync(async (req, res) => {
    const parsed = req.validatedBody;
    const { token, employee } = await loginEmployee(parsed);
    const safeEmployee = pick(employee, ["_id", "name", "email", "createdAt"]);

    return success(res, { token, employee: safeEmployee }, "Authenticated");
});
