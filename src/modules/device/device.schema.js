import { z } from "zod";

const employeeId = z.string().regex(/^[0-9a-fA-F]{24}$/);
const label = z.string().trim().min(1).max(255);

export const registerDeviceSchema = z.object({
    employeeId,
    deviceId: label.optional(),
    hostname: label,
    username: label,
    ipAddress: label,
    macAddress: label,
    monitoringConsent: z.literal(true),
}).strict();

export const heartbeatDeviceSchema = z.object({
    deviceId: label.optional(),
    status: z.enum(["online", "offline"]).default("online"),
    agentVersion: label.optional(),
}).strict();

export const updateDeviceSchema = z.object({
    employeeId: employeeId.optional(),
    hostname: label.optional(),
    username: label.optional(),
    ipAddress: label.optional(),
    macAddress: label.optional(),
    isActive: z.boolean().optional(),
    monitoringConsent: z.boolean().optional(),
}).strict();

export default { registerDeviceSchema, heartbeatDeviceSchema, updateDeviceSchema };
