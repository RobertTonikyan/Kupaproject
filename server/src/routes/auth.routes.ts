import { Router } from "express";
import { register } from "../controllers/auth.controller";
import { validate } from "../middleware/validate";
import { registerSchema } from "../schemas/auth.schema";

const router = Router();

router.post("/register", validate({ body: registerSchema }), register);

export default router;