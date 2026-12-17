import express from "express";
import * as controller from "./activity.controller.js";
import validateBody from "../../middlewares/validateBody.js";
import { createActivitySchema, createActivityBulkSchema } from "./activity.schema.js";
import { requireDevice, bindDeviceActivities } from "../../middlewares/deviceAuth.js";
import { requireAuth, requireRole } from "../../middlewares/auth.js";

const router = express.Router();
const admin = [requireAuth, requireRole("admin")];

router.post("/bulk", requireDevice, validateBody(createActivityBulkSchema), bindDeviceActivities, controller.bulkCreate);
router.post("/", requireDevice, validateBody(createActivitySchema), bindDeviceActivities, controller.create);
router.get("/", ...admin, controller.list);
router.get("/device/:deviceId", ...admin, controller.getByDevice);
router.get("/:id", ...admin, controller.getById);

export default router;
