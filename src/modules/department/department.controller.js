import catchAsync from "../../utils/catchAsync.js";
import * as service from "./department.service.js";
import { success, created, noContent } from "../../responses/apiResponse.js";
import pick from "../../utils/pick.js";
const pickFields = ["_id", "name", "description", "isactive"]

export const list = catchAsync(async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 50;
    const result = await service.listDepartments({ page, limit });
    const safeDepartments = result.data.map(deprt => pick(deprt, pickFields));
    return success(res, { ...result, data: safeDepartments }, "Departments retrieved");
});

export const create = catchAsync(async (req, res) => {
    const parsed = req.validatedBody;
    const department = await service.createDepartment(parsed);
    const safeDepartment = pick(department, pickFields);
    return created(res, safeDepartment, "Department created");
});

export const patch = catchAsync(async (req, res) => {
    const { id } = req.params;
    const updates = req.validatedBody;
    const department = await service.updateDepartment(id, updates);
    const safeDepartment = pick(department, pickFields);
    return success(res, safeDepartment, "Department updated");
});

export const remove = catchAsync(async (req, res) => {
    const { id } = req.params;
    await service.deleteDepartment(id);
    return noContent(res);
});
