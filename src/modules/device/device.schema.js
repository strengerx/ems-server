import { z } from "zod";

export const registerDeviceSchema = z.object({
    employeeId: z.string().min(1).optional(),
    deviceId: z.string().min(1).optional(),
    hostname: z.string().min(1),
    username: z.string().min(1),
    ipAddress: z.string().min(1),
    macAddress: z.string().min(1),
    operatingSystem: z.string().optional(),
    agentVersion: z.string().optional(),
    status: z.enum(["online", "offline"]).optional(),
    osInfo: z.string().optional(),
    ramInfo: z.string().optional(),
    cpuInfo: z.string().optional(),
    diskInfo: z.string().optional(),
    networkInfo: z.string().optional(),
});

export const heartbeatDeviceSchema = z.object({
    id: z.string().min(1).optional(),
    deviceId: z.string().min(1).optional(),
    macAddress: z.string().min(1).optional(),
    operatingSystem: z.string().optional(),
    agentVersion: z.string().optional(),
    status: z.enum(["online", "offline"]).optional(),
    osInfo: z.string().optional(),
    ramInfo: z.string().optional(),
    cpuInfo: z.string().optional(),
    diskInfo: z.string().optional(),
    networkInfo: z.string().optional(),
}).refine(data => data.id || data.deviceId || data.macAddress, {
    message: "One of id, deviceId or macAddress is required"
});

export const updateDeviceSchema = z.object({
    employeeId: z.string().min(1).optional(),
    hostname: z.string().min(1).optional(),
    username: z.string().min(1).optional(),
    ipAddress: z.string().min(1).optional(),
    macAddress: z.string().min(1).optional(),
    operatingSystem: z.string().optional(),
    agentVersion: z.string().optional(),
    status: z.enum(["online", "offline"]).optional(),
    osInfo: z.string().optional(),
    ramInfo: z.string().optional(),
    cpuInfo: z.string().optional(),
    diskInfo: z.string().optional(),
    networkInfo: z.string().optional(),
    isActive: z.boolean().optional(),
});

export default { registerDeviceSchema, heartbeatDeviceSchema, updateDeviceSchema };
