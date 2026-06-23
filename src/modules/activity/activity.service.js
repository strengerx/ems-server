import Activity from "../../models/activity.model.js";
import AppError from "../../errors/AppError.js";
import Device from "../../models/device.model.js";

export const SYNC_STATUS = {
    PENDING: 0,
    SYNCED: 1,
    FAILED: 2,
};

export const createActivity = async ({
    deviceId,
    employeeId = null,
    appName = "",
    windowTitle = "",
    startedAt,
    endedAt = null,
    duration = 0,
    syncStatus = SYNC_STATUS.PENDING,
}) => {
    const activity = await Activity.create({
        deviceId,
        employeeId,
        appName,
        windowTitle,
        startedAt,
        endedAt,
        duration,
        syncStatus,
    });

    return activity.toObject();
};

export const logActivity = async ({
    deviceId,
    employeeId = null,
    appName = "",
    windowTitle = "",
    startedAt = new Date(),
    endedAt = null,
    duration = 0,
    syncStatus = SYNC_STATUS.PENDING,
    action = "",
    description = "",
    details = {},
}) => {
    const activity = await Activity.create({
        deviceId,
        employeeId,
        appName,
        windowTitle,
        startedAt,
        endedAt,
        duration,
        syncStatus,
        action,
        description,
        details,
    });
    return activity.toObject();
};

export const createActivities = async (records) => {
    if (!Array.isArray(records) || records.length === 0) {
        throw new AppError("At least one activity record is required", 400, null, {
            code: "ERR_BAD_REQUEST",
        });
    }

    const activities = await Activity.insertMany(records, { ordered: true });
    return activities.map((activity) => activity.toObject());
};

export const listActivities = async ({
    page = 1,
    limit = 50,
    deviceId = null,
    employeeId = null,
    appName = null,
    syncStatus = null,
} = {}) => {
    const skip = (page - 1) * limit;
    const filter = {};

    if (deviceId) filter.deviceId = deviceId;
    if (employeeId) filter.employeeId = employeeId;
    if (appName) filter.appName = appName;
    if (syncStatus !== null) filter.syncStatus = syncStatus;

    const [activities, total] = await Promise.all([
        Activity.find(filter)
            .sort({ startedAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),
        Activity.countDocuments(filter),
    ]);
    const deviceIds = [...new Set(activities.map(a => a.deviceId))];
    const devices = await Device.find({ deviceId: { $in: deviceIds } })
        .select("_id deviceId hostname status lastSeen username");

    const deviceMap = new Map(devices.map(d => [d.deviceId, d]));

    const data = activities.map(activity => ({
        ...activity,
        device: deviceMap.get(activity.deviceId) || null,
    }));

    return { data, total, page, limit };
};

export const getActivitiesByDevice = async ({
    deviceId,
    page = 1,
    limit = 50,
} = {}) => {
    if (!deviceId) {
        throw new AppError("deviceId is required", 400, null, { code: "ERR_BAD_REQUEST" });
    }

    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
        Activity.find({ deviceId })
            .sort({ startedAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean(),
        Activity.countDocuments({ deviceId }),
    ]);

    return { data, total, page, limit };
};

export const getActivityById = async (id) => {
    const activity = await Activity.findById(id).lean();
    if (!activity) {
        throw new AppError("Activity not found", 404, null, { code: "ERR_NOT_FOUND" });
    }

    return activity;
};
