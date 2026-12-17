import { z } from "zod";

export const SYNC_STATUS = { PENDING: 0, SYNCED: 1, FAILED: 2 };

// No window titles, arbitrary logs, or owner IDs controlled by the agent.
export const createActivitySchema = z.object({
    deviceId: z.string().min(1).max(128).optional(),
    employeeId: z.string().min(1).max(128).optional(),
    appName: z.string().min(1).max(200),
    startedAt: z.coerce.date(),
    endedAt: z.coerce.date(),
    duration: z.number().int().nonnegative().max(86400),
}).strict().refine(data => data.endedAt >= data.startedAt, {
    message: "endedAt must not precede startedAt", path: ["endedAt"],
});

export const createActivityBulkSchema = z.array(createActivitySchema).min(1).max(100);
export default { createActivitySchema, createActivityBulkSchema };
