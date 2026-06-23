import { z } from "zod";

export const SYNC_STATUS = {
    PENDING: 0,
    SYNCED: 1,
    FAILED: 2,
};

export const createActivitySchema = z.object({
    deviceId: z.string().min(1),
    employeeId: z.string().optional(),
    appName: z.string().optional(),
    windowTitle: z.string().optional(),
    startedAt: z.coerce.date(),
    endedAt: z.coerce.date().optional(),
    duration: z.number().int().nonnegative().optional(),
    syncStatus: z.number().int().optional()
        .refine((value) => value === undefined || Object.values(SYNC_STATUS).includes(value), {
            message: "Invalid syncStatus",
        }),
    action: z.string().optional(),
    description: z.string().optional(),
    details: z.record(z.any()).optional(),
});

export const createActivityBulkSchema = z.array(createActivitySchema).min(1);

export const listActivitiesSchema = z.object({
    page: z.number().optional(),
    limit: z.number().optional(),
    deviceId: z.string().optional(),
    employeeId: z.string().optional(),
    appName: z.string().optional(),
    syncStatus: z.number().int().optional(),
});

export default { createActivitySchema, listActivitiesSchema };
