import mongoose from "mongoose";
import Employee from "../models/employee.model.js";
import { forbidden, unauthorized } from "../errors/httpErrors.js";
import { verifyToken } from "../tokens/jwt.js";

export const bearerToken = (req) => {
    const value = req.headers.authorization;
    const match = typeof value === "string" && /^Bearer ([^\s]+)$/i.exec(value);
    return match ? match[1] : null;
};

export const requireAuth = async (req, res, next) => {
    const token = bearerToken(req);
    if (!token) return next(unauthorized());
    let payload;
    try {
        payload = verifyToken({ token });
        if (!mongoose.isValidObjectId(payload.id)) throw unauthorized();
    } catch {
        return next(unauthorized());
    }
    try {
        // Roles and active status are authoritative in the database, not in old JWT claims.
        const user = await Employee.findById(payload.id).select("_id role active").lean();
        if (!user?.active) return next(unauthorized());
        req.user = user;
        return next();
    } catch (error) {
        return next(error);
    }
};

export const requireRole = (role) => (req, res, next) => {
    if (!req.user) return next(unauthorized());
    if (req.user.role !== role) return next(forbidden("Insufficient permissions"));
    return next();
};

export default requireAuth;
