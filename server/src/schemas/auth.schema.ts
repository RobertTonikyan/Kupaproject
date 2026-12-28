import { z } from "zod";

export const registerSchema = z.object({
    fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(60),
    email: z.email("Invalid email").trim().toLowerCase(),
    password: z.string().min(8, "Password must be at least 8 cgaracters").max(100)
});

export const loginSchema = z.object({
    email: z.email("Invalid email").trim().toLowerCase(),
    password: z.string().min(1, "Password is required")
});