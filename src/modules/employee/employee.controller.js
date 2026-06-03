import catchAsync from "../../utils/catchAsync.js";
import * as service from "./employee.service.js";
import { success, created, noContent } from "../../responses/apiResponse.js";
import pick from "../../utils/pick.js";
const pickFields = ["_id", "name", "email", "role", "active"]

export const list = catchAsync(async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 50;
    const result = await service.listEmployees({ page, limit });
    const safeEmployees = result.data.map(user => pick(user, pickFields));
    return success(res, { ...result, data: safeEmployees }, "Employees retrieved");
});

export const create = catchAsync(async (req, res) => {
    const parsed = req.validatedBody;
    const employee = await service.createEmployee(parsed);
    const safeEmployee = pick(employee, pickFields);
    return created(res, safeEmployee, "Employee created");
});

export const getById = catchAsync(async (req, res) => {
    const { id } = req.params;
    const employee = await service.getEmployeeById(id);
    const safeEmployee = pick(employee, pickFields);
    return success(res, safeEmployee, "Employee retrieved");
});

export const patch = catchAsync(async (req, res) => {
    const { id } = req.params;
    const updates = req.validatedBody;
    const employee = await service.updateEmployee(id, updates);
    const safeEmployee = pick(employee, pickFields);
    return success(res, safeEmployee, "Employee updated");
});

export const remove = catchAsync(async (req, res) => {
    const { id } = req.params;
    await service.deleteEmployee(id);
    return noContent(res);
});
