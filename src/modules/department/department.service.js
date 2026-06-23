import Department from "../../models/department.model.js";
import AppError from "../../errors/AppError.js";

export const listDepartments = async ({ page = 1, limit = 50, filter = {} } = {}) => {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
        Department.find(filter).skip(skip).limit(limit).lean(),
        Department.countDocuments(filter)
    ]);

    return { data, total, page, limit };
};

export const createDepartment = async ({ name, description, isactive = true }) => {
    const department = await Department.create({ name, description, isactive });
    return department.toObject();
};

export const updateDepartment = async (id, updates) => {
    const department = await Department.findByIdAndUpdate(id, updates, {
        returnDocument: "after",
        runValidators: true,
        lean: true
    });

    if (!department) {
        throw new AppError("Department not found", 404, null, { code: "ERR_NOT_FOUND" });
    }

    return department;
};

export const deleteDepartment = async (id) => {
    const department = await Department.findByIdAndDelete(id).lean();
    if (!department) {
        throw new AppError("Department not found", 404, null, { code: "ERR_NOT_FOUND" });
    }

    return;
};
