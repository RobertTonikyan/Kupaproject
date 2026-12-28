import { NextFunction, Request, Response } from "express";
import { AppError } from "../utils/AppError";
import { AUTH_COOKIE, verifyToken } from "../utils/auth";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
    const token = req.cookies?.[AUTH_COOKIE];
    if(!token) {
        throw new AppError(401, "Not authenticated");
    }

    try {
        const payload = verifyToken(token);
        req.user = { id: payload.sub, role: payload.role };
    } catch {
        throw new AppError(401, "Session expired, please log in again");
    }

    next()
}

export function requireRole(role: "user" | "admin") {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user) {
            throw new AppError(401, "Not authenticated");
        }
        if (req.user.role !== role) {
            throw new AppError(403, "You do not have permission");
        }
        next();
    };
}