import catchAsync from "../../utils/catchAsync.js";
import { created, success } from "../../responses/apiResponse.js";
import { registerEmployee, loginEmployee } from "./auth.service.js";

export const register = catchAsync(async (req, res) => {
    const parsed = req.validatedBody;
    const { token, employee } = await registerEmployee(parsed);

    return created(res, { token, employee }, "Account created");
});

export const authenticate = catchAsync(async (req, res) => {
    const parsed = req.validatedBody;
    const { token, employee } = await loginEmployee(parsed);

    return success(res, { token, employee }, "Authenticated");
});
