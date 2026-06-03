import express from "express";
import * as controller from "./device.controller.js";
import validateBody from "../../middlewares/validateBody.js";
import { registerDeviceSchema, heartbeatDeviceSchema, updateDeviceSchema } from "./device.schema.js";

const router = express.Router();

router.post("/register", validateBody(registerDeviceSchema), controller.register);
router.post("/heartbeat", validateBody(heartbeatDeviceSchema), controller.heartbeat);
router.get("/", controller.list);
router.get("/:id", controller.getById);
router.patch("/:id", validateBody(updateDeviceSchema), controller.patch);
router.delete("/:id", controller.remove);

export default router;
