import express from "express";
import { authenticate, register } from "./auth.controller.js";
import { requireAuth, requireRole } from "../../middlewares/auth.js";
import validateBody from "../../middlewares/validateBody.js";
import { loginSchema, registerSchema } from "./auth.schema.js";

const router = express.Router();

router.post("/login", validateBody(loginSchema), authenticate);
router.post("/register", requireAuth, requireRole("admin"), validateBody(registerSchema), register);

export default router;

