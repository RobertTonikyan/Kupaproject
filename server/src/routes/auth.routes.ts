import { Router } from "express";
import { login, logout, me, register } from "../controllers/auth.controller";
import { loginLimiter } from "../middleware/rateLimit";
import { requireAuth } from "../middleware/requireAuth";
import { validate } from "../middleware/validate";
import { loginSchema, registerSchema } from "../schemas/auth.schema";

const router = Router();

router.post("/register", validate({ body: registerSchema }), register);
router.post("/login", loginLimiter, validate({ body: loginSchema }), login);
router.post("/logout", logout);
router.get("/me", requireAuth, me);

export default router;