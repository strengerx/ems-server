import jwt from "jsonwebtoken";
import Employee from "../../models/employee.model.js";
import AppError from "../../errors/AppError.js";
import { env } from "../../config/env.js";
import { hashPassword, comparePassword } from "../../utils/hash.js";

const createAuthToken = (employee) => {
    const payload = {
        id: employee._id,
        email: employee.email,
        role: employee.role
    };

    return jwt.sign(payload, env.JWT_SECRET, {
        expiresIn: env.JWT_EXPIRES_IN
    });
};

export const registerEmployee = async ({ name, email, password }) => {
    const existingEmployee = await Employee.findOne({ email });
    if (existingEmployee) {
        throw new AppError("Email already in use", 409, null, { code: "ERR_CONFLICT" });
    }

    const hashedPassword = await hashPassword(password);
    const employee = await Employee.create({
        name,
        email,
        password: hashedPassword
    });

    return {
        employee: employee.toJSON(),
        token: createAuthToken(employee)
    };
};

export const loginEmployee = async ({ email, password }) => {
    const employee = await Employee.findOne({ email, active: true });
    if (!employee) {
        throw new AppError("Invalid credentials", 401, null, { code: "ERR_AUTH" });
    }

    const isMatch = await comparePassword(password, employee.password);
    if (!isMatch) {
        throw new AppError("Invalid credentials", 401, null, { code: "ERR_AUTH" });
    }

    return {
        employee: employee.toJSON(),
        token: createAuthToken(employee)
    };
};
