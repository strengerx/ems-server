import catchAsync from "../../utils/catchAsync.js";
import * as service from "./activity.service.js";
import { success, created } from "../../responses/apiResponse.js";
import pick from "../../utils/pick.js";

const pickFields = [
    "_id",
    "deviceId",
    "employeeId",
    "appName",
    "windowTitle",
    "startedAt",
    "endedAt",
    "duration",
    "syncStatus",
    "createdAt",
    "updatedAt",
    "device"
];

export const create = catchAsync(async (req, res) => {
    const parsed = req.validatedBody;
    const activity = await service.createActivity(parsed);
    const safeActivity = pick(activity, pickFields);
    return created(res, safeActivity, "Activity logged");
});

export const bulkCreate = catchAsync(async (req, res) => {
    const parsed = req.validatedBody;
    const activities = await service.createActivities(parsed);
    const safeActivities = activities.map((activity) => pick(activity, pickFields));
    return created(res, { activities: safeActivities }, "Activities logged");
});

export const list = catchAsync(async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 50;
    const deviceId = req.query.deviceId || null;
    const employeeId = req.query.employeeId || null;
    const appName = req.query.appName || null;
    const syncStatus = req.query.syncStatus !== undefined ? Number(req.query.syncStatus) : null;

    const result = await service.listActivities({ page, limit, deviceId, employeeId, appName, syncStatus });
    const safeActivities = result.data.map(activity =>
        pick(activity, pickFields)
    );

    return success(
        res,
        { ...result, data: safeActivities },
        "Activities retrieved"
    );
});

export const getByDevice = catchAsync(async (req, res) => {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 50;
    const { deviceId } = req.params;

    const result = await service.getActivitiesByDevice({ deviceId, page, limit });
    const safeActivities = result.data.map(activity =>
        pick(activity, pickFields)
    );

    return success(
        res,
        { ...result, data: safeActivities },
        "Device activities retrieved"
    );
});

export const getById = catchAsync(async (req, res) => {
    const { id } = req.params;
    const activity = await service.getActivityById(id);
    const safeActivity = pick(activity, pickFields);
    return success(res, safeActivity, "Activity retrieved");
});
