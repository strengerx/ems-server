import { createHash, randomBytes } from "node:crypto";
import Device from "../models/device.model.js";
import Employee from "../models/employee.model.js";
import { forbidden, unauthorized } from "../errors/httpErrors.js";
import { bearerToken } from "./auth.js";

export const hashDeviceToken = (token) => createHash("sha256").update(token).digest("hex");
export const generateDeviceToken = () => randomBytes(32).toString("base64url");

export const requireDevice = async (req, res, next) => {
    const token = bearerToken(req);
    if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return next(unauthorized());
    try {
        const hash = hashDeviceToken(token);
        const device = await Device.findOne({
            credentialHash: hash, isActive: true, monitoringConsent: true,
        }).select("_id deviceId employeeId").lean();
        if (!device?.employeeId) return next(unauthorized());
        const employee = await Employee.findById(device.employeeId).select("_id active").lean();
        if (!employee?.active) return next(forbidden("Device owner is inactive"));
        req.device = { ...device, credentialHash: hash };
        return next();
    } catch (error) {
        return next(error);
    }
};

export const bindDeviceActivities = (req, res, next) => {
    const records = Array.isArray(req.validatedBody) ? req.validatedBody : [req.validatedBody];
    const { deviceId, employeeId } = req.device;
    if (records.some(record => (record.deviceId && record.deviceId !== deviceId)
            || (record.employeeId && record.employeeId !== String(employeeId)))) {
        return next(forbidden("Device cannot submit activity for another device or employee"));
    }
    const bound = records.map(record => ({
        ...record, deviceId, employeeId: String(employeeId), syncStatus: 1,
    }));
    req.validatedBody = Array.isArray(req.validatedBody) ? bound : bound[0];
    return next();
};
