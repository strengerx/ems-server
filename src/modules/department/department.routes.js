import express from "express";
import * as controller from "./department.controller.js";
import validateBody from "../../middlewares/validateBody.js";
import { createDepartmentSchema, updateDepartmentSchema } from "./department.schema.js";

const router = express.Router();

router.get("/", controller.list);
router.post("/", validateBody(createDepartmentSchema), controller.create);
router.patch("/:id", validateBody(updateDepartmentSchema), controller.patch);
router.delete("/:id", controller.remove);

export default router;
