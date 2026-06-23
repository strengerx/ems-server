import Device from "../../models/device.model.js";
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

export const registerDevice = async ({
    employeeId,
    deviceId,
    hostname,
    username,
    ipAddress,
    macAddress,
    operatingSystem = "",
    agentVersion = "1.0.0",
    status = "offline",
    osInfo = "",
    ramInfo = "",
    cpuInfo = "",
    diskInfo = "",
    networkInfo = "",
    isActive = true
}) => {
    const existing = await Device.findOne({ macAddress });
    if (existing) {
        throw new AppError("Device already registered", 409, null, { code: "ERR_CONFLICT" });
    }

    const device = await Device.create({
        employeeId,
        deviceId,
        hostname,
        username,
        ipAddress,
        macAddress,
        operatingSystem,
        agentVersion,
        status,
        osInfo,
        ramInfo,
        cpuInfo,
        diskInfo,
        networkInfo,
        isActive,
    });

    // Log the device registration activity
    await logActivity({
        deviceId: device._id.toString(),
        action: "register",
        description: `Device registered: ${hostname} (${macAddress})`,
        details: {
            employeeId,
            hostname,
            macAddress,
            ipAddress,
        },
    });

    return device.toObject();
};

export const heartbeatDevice = async ({
    id,
    deviceId,
    macAddress,
    operatingSystem,
    agentVersion,
    status = "online",
    osInfo,
    ramInfo,
    cpuInfo,
    diskInfo,
    networkInfo
}) => {
    const updates = {
        lastSeen: new Date(),
        status,
    };

    if (operatingSystem !== undefined) updates.operatingSystem = operatingSystem;
    if (agentVersion !== undefined) updates.agentVersion = agentVersion;
    if (osInfo !== undefined) updates.osInfo = osInfo;
    if (ramInfo !== undefined) updates.ramInfo = ramInfo;
    if (cpuInfo !== undefined) updates.cpuInfo = cpuInfo;
    if (diskInfo !== undefined) updates.diskInfo = diskInfo;
    if (networkInfo !== undefined) updates.networkInfo = networkInfo;

    let filter = null;
    if (macAddress) filter = { macAddress };
    else if (id) filter = { _id: id };
    else if (deviceId) {
        // if deviceId looks like an ObjectId use it, otherwise try macAddress
        const isObjectId = /^[0-9a-fA-F]{24}$/.test(deviceId);
        filter = isObjectId ? { _id: deviceId } : { macAddress: deviceId };
    }

    if (!filter) {
        throw new AppError("Missing identifier for heartbeat", 400, null, { code: "ERR_BAD_REQUEST" });
    }

    const device = await Device.findOneAndUpdate(filter, updates, {
        returnDocument: "after",
        lean: true,
    });

    if (!device) {
        throw new AppError("Device not found", 404, null, { code: "ERR_NOT_FOUND" });
    }

    // Log the device heartbeat activity
    await logActivity({
        deviceId: device._id.toString(),
        action: "heartbeat",
        description: `Heartbeat received - Status: ${status}`,
        details: {
            status,
            lastSeen: device.lastSeen,
        },
    });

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
    const device = await Device.findByIdAndUpdate(id, updates, {
        returnDocument: "after",
        runValidators: true,
        lean: true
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
