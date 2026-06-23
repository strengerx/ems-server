import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
    {
        deviceId: {
            type: String,
            required: true,
            index: true,
        },

        employeeId: {
            type: String,
            default: null,
            index: true,
        },

        appName: {
            type: String,
            trim: true,
            default: "",
            index: true,
        },

        windowTitle: {
            type: String,
            trim: true,
            default: "",
        },

        action: {
            type: String,
            trim: true,
            default: "",
            index: true,
        },

        description: {
            type: String,
            trim: true,
            default: "",
        },

        details: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },

        startedAt: {
            type: Date,
            required: true,
            index: true,
        },

        endedAt: {
            type: Date,
            default: null,
        },

        duration: {
            type: Number,
            default: 0,
        },

        syncStatus: {
            type: Number,
            enum: [0, 1, 2],
            default: 0,
            index: true,
        },
    },
    {
        timestamps: true,
        versionKey: false,
    }
);

activitySchema.index({
    deviceId: 1,
    startedAt: -1,
});

export default mongoose.model("Activity", activitySchema);
