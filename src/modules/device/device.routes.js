import express from "express";
import * as controller from "./device.controller.js";
import validateBody from "../../middlewares/validateBody.js";
import { registerDeviceSchema, heartbeatDeviceSchema, updateDeviceSchema } from "./device.schema.js";
import { requireAuth, requireRole } from "../../middlewares/auth.js";
import { requireDevice } from "../../middlewares/deviceAuth.js";

const router = express.Router();
const admin = [requireAuth, requireRole("admin")];

// A device credential authorizes only its own heartbeat and identity.
router.get("/self", requireDevice, controller.self);
router.post("/heartbeat", requireDevice, validateBody(heartbeatDeviceSchema), controller.heartbeat);

// Provision and manage devices exclusively with an active admin account.
router.post("/register", ...admin, validateBody(registerDeviceSchema), controller.register);
router.post("/:id/rotate-token", ...admin, controller.rotateToken);
router.get("/", ...admin, controller.list);
router.get("/:id", ...admin, controller.getById);
router.patch("/:id", ...admin, validateBody(updateDeviceSchema), controller.patch);
router.delete("/:id", ...admin, controller.remove);

export default router;
