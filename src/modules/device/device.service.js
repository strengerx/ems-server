import Device from "../../models/device.model.js";
import Employee from "../../models/employee.model.js";
import { randomUUID } from "node:crypto";
import { generateDeviceToken, hashDeviceToken } from "../../middlewares/deviceAuth.js";
import { forbidden, notFound } from "../../errors/httpErrors.js";
import AppError from "../../errors/AppError.js";
import { logActivity } from "../activity/activity.service.js";

export const listDevices = async ({ page = 1, limit = 50, filter = {} } = {}) => {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
        Device.find(filter).skip(skip).limit(limit).lean(),
        Device.countDocuments(filter)
    ]);

    return { data, total, page, limit };
};

const ensureActiveEmployee = async (employeeId) => {
    const employee = await Employee.findById(employeeId).select("_id active").lean();
    if (!employee?.active) throw forbidden("Assign an active employee before enrollment");
};

export const registerDevice = async ({ employeeId, deviceId, monitoringConsent, ...labels }) => {
    await ensureActiveEmployee(employeeId);
    if (monitoringConsent !== true) throw forbidden("Documented monitoring consent is required");
    const existing = await Device.findOne({ macAddress: labels.macAddress });
    if (existing) throw new AppError("Device already registered", 409, null, { code: "ERR_CONFLICT" });
    const token = generateDeviceToken();
    const device = await Device.create({
        ...labels, employeeId, deviceId: deviceId || randomUUID(),
        monitoringConsent: true, consentGrantedAt: new Date(), isActive: true,
        credentialHash: hashDeviceToken(token), status: "offline",
    });
    return { device: device.toObject(), token };
};

export const rotateDeviceToken = async (id) => {
    const device = await Device.findById(id).lean();
    if (!device) throw notFound("Device not found");
    if (!device.isActive || !device.monitoringConsent || !device.employeeId) {
        throw forbidden("Device must be active, assigned and consented");
    }
    await ensureActiveEmployee(device.employeeId);
    const token = generateDeviceToken();
    const updated = await Device.findOneAndUpdate({
        _id: id, isActive: true, monitoringConsent: true, employeeId: device.employeeId,
    }, { credentialHash: hashDeviceToken(token) }, { returnDocument: "after" }).lean();
    if (!updated) throw forbidden("Device enrollment has changed");
    return { device: updated, token };
};

export const heartbeatDevice = async (identity, { deviceId, status = "online", agentVersion }) => {
    if (deviceId && deviceId !== identity.deviceId) throw forbidden("Device identity mismatch");
    const updates = { lastSeen: new Date(), status };
    if (agentVersion !== undefined) updates.agentVersion = agentVersion;
    // Re-check authorization at the write so revoked credentials cannot update another device.
    const device = await Device.findOneAndUpdate({
        _id: identity._id, employeeId: identity.employeeId, credentialHash: identity.credentialHash,
        isActive: true, monitoringConsent: true,
    }, updates, { returnDocument: "after", runValidators: true }).lean();
    if (!device) throw forbidden("Device authorization revoked");
    return device;
};

export const getDeviceById = async (id) => {
    const device = await Device.findById(id).lean();
    if (!device) {
        throw new AppError("Device not found", 404, null, { code: "ERR_NOT_FOUND" });
    }

    return device;
};

export const updateDevice = async (id, updates) => {
    const existing = await Device.findById(id).lean();
    if (!existing) throw notFound("Device not found");
    if (updates.employeeId) await ensureActiveEmployee(updates.employeeId);
    const reassigned = updates.employeeId && String(existing.employeeId) !== updates.employeeId;
    const revoke = reassigned || updates.isActive === false || updates.monitoringConsent === false;
    if (reassigned) {
        updates.monitoringConsent = false;
        updates.consentGrantedAt = null;
    } else if (updates.monitoringConsent !== undefined) {
        updates.consentGrantedAt = updates.monitoringConsent ? new Date() : null;
    }
    const update = { $set: updates, ...(revoke ? { $unset: { credentialHash: 1 } } : {}) };
    const device = await Device.findByIdAndUpdate(id, update, {
        returnDocument: "after", runValidators: true, lean: true,
    });
    if (!device) {
        throw new AppError("Device not found", 404, null, { code: "ERR_NOT_FOUND" });
    }

    // Log the device update activity
    await logActivity({
        deviceId: id,
        action: "update",
        description: "Device updated",
        details: {
            updatedFields: Object.keys(updates),
        },
    });

    return device;
};

export const deleteDevice = async (id) => {
    const device = await Device.findByIdAndDelete(id).lean();
    if (!device) {
        throw new AppError("Device not found", 404, null, { code: "ERR_NOT_FOUND" });
    }

    // Log the device deletion activity
    await logActivity({
        deviceId: id,
        action: "delete",
        description: `Device deleted: ${device.hostname || "unknown"}`,
        details: {
            hostname: device.hostname,
            macAddress: device.macAddress,
        },
    });

    return;
};
