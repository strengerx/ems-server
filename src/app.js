import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import cors from "cors";
import mongoose from "mongoose";

import { success as successResponse } from "./responses/apiResponse.js";
import { requireAuth, requireRole } from "./middlewares/auth.js";
import authRoutes from "./modules/auth/auth.routes.js";
import employeeRoutes from "./modules/employee/employee.routes.js";
import departmentRoutes from "./modules/department/department.routes.js";
import deviceRoutes from "./modules/device/device.routes.js";
import activityRoutes from "./modules/activity/activity.routes.js";

import { globalErrorHandler } from "./errors/errorHandler.js";
import { notFound } from "./errors/httpErrors.js";

const app = express();

app.disable("x-powered-by");

app.use(
    helmet({
        crossOriginResourcePolicy: false,
    })
);

app.use(cors());

app.use(express.json({ limit: "64kb" }));
app.use(express.urlencoded({ extended: true }));

app.use(morgan(":method :status :response-time ms"));

/**
 * Home Route
 */
app.get("/", (req, res) => {
    return successResponse(
        res,
        {
            name: "Employee Monitoring System",
            version: "1.0.0",
            status: "running",
        },
        "Welcome to EMS API"
    );
});

/**
 * Health Check
 */
app.get("/health", (req, res) => {
    const ready = mongoose.connection.readyState === 1;
    return successResponse(res, { ready }, ready ? "EMS server ready" : "EMS server not ready", ready ? 200 : 503);
});

/**
 * API Information
 */
app.get("/api", (req, res) => {
    return successResponse(
        res,
        {
            version: "v1",
            endpoints: {
                auth: "/api/auth",
                health: "/health",
            },
        },
        "EMS API Information"
    );
});

/**
 * Routes
 */
app.use("/api/auth", authRoutes);
app.use("/api/employees", requireAuth, requireRole("admin"), employeeRoutes);
app.use("/api/departments", requireAuth, requireRole("admin"), departmentRoutes);
app.use("/api/devices", deviceRoutes);
app.use("/api/activities", activityRoutes);

/**
 * 404 Handler
 */
app.use((req, res, next) => {
    next(notFound(`Cannot ${req.method} ${req.originalUrl}`));
});

/**
 * Global Error Handler
 */
app.use(globalErrorHandler);

export default app;
