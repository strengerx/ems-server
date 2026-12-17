import mongoose from "mongoose";

const deviceSchema = new mongoose.Schema(
    {
        employeeId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Employee",
            index: true,
        },

        deviceId: {
            type: String,
            required: true,
            unique: true
        },

        credentialHash: { type: String, select: false, unique: true, sparse: true },
        monitoringConsent: { type: Boolean, default: false },
        consentGrantedAt: { type: Date, default: null },

        hostname: {
            type: String,
            required: true,
            trim: true,
        },

        username: {
            type: String,
            required: true,
            trim: true,
        },

        ipAddress: {
            type: String,
            required: true,
        },

        macAddress: {
            type: String,
            required: true,
            unique: true,
            index: true,
        },

        operatingSystem: {
            type: String,
            default: "",
        },

        agentVersion: {
            type: String,
            default: "1.0.0",
        },

        status: {
            type: String,
            enum: ["online", "offline"],
            default: "offline",
            index: true,
        },

        lastSeen: {
            type: Date,
            default: null,
            index: true,
        },

        registeredAt: {
            type: Date,
            default: Date.now,
        },

        isActive: {
            type: Boolean,
            default: true,
        },

        osInfo: {
            type: String,
            default: "",
        },

        ramInfo: {
            type: String,
            default: "",
        },

        cpuInfo: {
            type: String,
            default: "",
        },

        diskInfo: {
            type: String,
            default: "",
        },

        networkInfo: {
            type: String,
            default: "",
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

deviceSchema.index({
    employeeId: 1,
    status: 1,
});

export default mongoose.model("Device", deviceSchema);
