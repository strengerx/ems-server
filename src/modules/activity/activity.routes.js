import express from "express";
import * as controller from "./activity.controller.js";
import validateBody from "../../middlewares/validateBody.js";
import { createActivitySchema, createActivityBulkSchema } from "./activity.schema.js";

const router = express.Router();

router.post("/bulk", validateBody(createActivityBulkSchema), controller.bulkCreate);
router.post("/", validateBody(createActivitySchema), controller.create);
router.get("/", controller.list);
router.get("/device/:deviceId", controller.getByDevice);
router.get("/:id", controller.getById);

export default router;
