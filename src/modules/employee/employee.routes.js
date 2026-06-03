import express from "express";
import * as controller from "./employee.controller.js";
import validateBody from "../../middlewares/validateBody.js";
import { createEmployeeSchema, updateEmployeeSchema } from "./employee.schema.js";

const router = express.Router();

router.get("/", controller.list);
router.post("/", validateBody(createEmployeeSchema), controller.create);
router.get("/:id", controller.getById);
router.patch("/:id", validateBody(updateEmployeeSchema), controller.patch);
router.delete("/:id", controller.remove);

export default router;
