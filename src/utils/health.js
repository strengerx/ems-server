import mongoose from "mongoose";

const mongoStates = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
};

const formatMB = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;

export const getHealthInfo = () => {
    const memory = process.memoryUsage();
    const uptimeSeconds = Math.floor(process.uptime());

    return {
        status: mongoose.connection.readyState === 1 ? "healthy" : "degraded",

        uptime: {
            seconds: uptimeSeconds,
            minutes: Math.floor(uptimeSeconds / 60),
            hours: Math.floor(uptimeSeconds / 3600),
        },

        timestamp: new Date().toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "medium",
            timeZone: "Asia/Kolkata",
        }),

        environment: process.env.NODE_ENV,

        services: {
            mongodb: {
                status: mongoStates[mongoose.connection.readyState],
                database: mongoose.connection.name,
                host: mongoose.connection.host,
            },
        },

        memory: {
            rss: formatMB(memory.rss),
            heapTotal: formatMB(memory.heapTotal),
            heapUsed: formatMB(memory.heapUsed),
            external: formatMB(memory.external),
            arrayBuffers: formatMB(memory.arrayBuffers),
        },

        pid: process.pid,
        version: process.version,
    };
};

export default getHealthInfo;
