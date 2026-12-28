import { Request } from "express";
import { rateLimit } from "express-rate-limit";

export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req: Request) => String(req.body?.email ?? "").toLowerCase(),
  message: { error: "Too many failed login attempts, try again in 15 minutes" },
});