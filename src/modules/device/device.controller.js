import catchAsync from "../../utils/catchAsync.js";
import * as service from "./device.service.js";
import { success, created, noContent } from "../../responses/apiResponse.js";
import pick from "../../utils/pick.js";

const pickFields = [
    "_id",
    "employeeId",
    "hostname",
    "username",
    "ipAddress",
    "macAddress",
    "operatingSystem",
    "agentVersion",
    "status",
    "lastSeen",
    "registeredAt",
    "isActive",
    "osInfo",
    "ramInfo",
    "cpuInfo",
    "diskInfo",
    "networkInfo",
    "createdAt",
    "updatedAt",
];

export const register = catchAsync(async (req, res) => {
    const parsed = req.validatedBody;
    const device = await service.registerDevice(parsed);
    const safeDevice = pick(device, pickFields);
    return created(res, safeDevice, "Device registered");
});

export const heartbeat = catchAsync(async (req, res) => {
    const parsed = req.validatedBody;
    const device = await service.heartbeatDevice(parsed);
    const safeDevice = pick(device, pickFields);
    return success(res, safeDevice, "Heartbeat received");
});

export const list = catchAsync(async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 50;
    const result = await service.listDevices({ page, limit });
    const safeDevices = result.data.map(device => pick(device, pickFields));
    return success(res, { ...result, data: safeDevices }, "Devices retrieved");
});

export const getById = catchAsync(async (req, res) => {
    const { id } = req.params;
    const device = await service.getDeviceById(id);
    const safeDevice = pick(device, pickFields);
    return success(res, safeDevice, "Device retrieved");
});

export const patch = catchAsync(async (req, res) => {
    const { id } = req.params;
    const updates = req.validatedBody;
    const device = await service.updateDevice(id, updates);
    const safeDevice = pick(device, pickFields);
    return success(res, safeDevice, "Device updated");
});

export const remove = catchAsync(async (req, res) => {
    const { id } = req.params;
    await service.deleteDevice(id);
    return noContent(res);
});
