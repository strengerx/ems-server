import { z } from "zod";

export const createEmployeeSchema = z.object({
    name: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(6),
    role: z.enum(["employee", "admin"]).optional()
});

export const updateEmployeeSchema = z.object({
    name: z.string().min(1).optional(),
    email: z.string().email().optional(),
    password: z.string().min(6).optional(),
    role: z.enum(["employee", "admin"]).optional(),
    active: z.boolean().optional()
});

export default { createEmployeeSchema, updateEmployeeSchema };
