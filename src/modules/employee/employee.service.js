import Employee from "../../models/employee.model.js";
import AppError from "../../errors/AppError.js";
import { hashPassword } from "../../utils/hash.js";

export const listEmployees = async ({ page = 1, limit = 50, filter = {} } = {}) => {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
        Employee.find(filter).skip(skip).limit(limit).lean(),
        Employee.countDocuments(filter)
    ]);

    return { data, total, page, limit };
};

export const createEmployee = async ({ name, email, password, role }) => {
    const existing = await Employee.findOne({ email });
    if (existing) {
        throw new AppError("Email already in use", 409, null, { code: "ERR_CONFLICT" });
    }

    const hashed = await hashPassword(password);
    const employee = await Employee.create({ name, email, password: hashed, role });
    return employee.toJSON();
};

export const getEmployeeById = async (id) => {
    const employee = await Employee.findById(id).lean();
    if (!employee) {
        throw new AppError("Employee not found", 404, null, { code: "ERR_NOT_FOUND" });
    }
    return employee;
};

export const updateEmployee = async (id, updates) => {
    if (updates.password) {
        updates.password = await hashPassword(updates.password);
    }

    const employee = await Employee.findByIdAndUpdate(id, updates, { returnDocument: "after", runValidators: true }).lean();
    if (!employee) {
        throw new AppError("Employee not found", 404, null, { code: "ERR_NOT_FOUND" });
    }

    return employee;
};

export const deleteEmployee = async (id) => {
    const employee = await Employee.findByIdAndDelete(id).lean();
    if (!employee) {
        throw new AppError("Employee not found", 404, null, { code: "ERR_NOT_FOUND" });
    }
    return;
};
