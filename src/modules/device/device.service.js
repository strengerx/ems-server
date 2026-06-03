import Device from "../../models/device.model.js";
import AppError from "../../errors/AppError.js";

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

    return device.toObject();
};

export const heartbeatDevice = async ({
    id,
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

    const device = await Device.findByIdAndUpdate(id, updates, {
        new: true,
        lean: true,
    });

    if (!device) {
        throw new AppError("Device not found", 404, null, { code: "ERR_NOT_FOUND" });
    }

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
        new: true,
        runValidators: true,
        lean: true
    });

    if (!device) {
        throw new AppError("Device not found", 404, null, { code: "ERR_NOT_FOUND" });
    }

    return device;
};

export const deleteDevice = async (id) => {
    const device = await Device.findByIdAndDelete(id).lean();
    if (!device) {
        throw new AppError("Device not found", 404, null, { code: "ERR_NOT_FOUND" });
    }

    return;
};
