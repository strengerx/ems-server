import catchAsync from "../../utils/catchAsync.js";
import * as service from "./device.service.js";
import { success, created, noContent } from "../../responses/apiResponse.js";
import pick from "../../utils/pick.js";

const pickFields = [
    "_id",
    "deviceId",
    "monitoringConsent",
    "consentGrantedAt",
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
    const { device, token } = await service.registerDevice(parsed);
    res.setHeader("Cache-Control", "no-store");
    return created(res, { device: pick(device, pickFields), token }, "Device enrolled; token is shown once");
});

export const heartbeat = catchAsync(async (req, res) => {
    const parsed = req.validatedBody;
    const device = await service.heartbeatDevice(req.device, parsed);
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

export const self = catchAsync(async (req, res) => {
    res.setHeader("Cache-Control", "no-store");
    return success(res, { deviceId: req.device.deviceId }, "Device authenticated");
});

export const rotateToken = catchAsync(async (req, res) => {
    const { device, token } = await service.rotateDeviceToken(req.params.id);
    res.setHeader("Cache-Control", "no-store");
    return success(res, { device: pick(device, pickFields), token }, "Device token rotated; token is shown once");
});
