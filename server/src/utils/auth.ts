import { Response } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config";

export const AUTH_COOKIE = "token";

type TokenPayload = {
  sub: string;
  role: "user" | "admin";
};

export function signToken(userId: string, role: "user" | "admin") {
  return jwt.sign({ role }, config.jwtSecret, {
    subject: userId,
    expiresIn: `${config.jwtExpiresInDays}d`,
  });
}

export function verifyToken(token: string): TokenPayload {
  return jwt.verify(token, config.jwtSecret) as TokenPayload;
}

export function setAuthCookie(res: Response, token: string) {
  res.cookie(AUTH_COOKIE, token, {
    httpOnly: true,
    secure: config.isProduction,
    sameSite: "lax",
    maxAge: config.jwtExpiresInDays * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookie(res: Response) {
  res.clearCookie(AUTH_COOKIE, {
    httpOnly: true,
    secure: config.isProduction,
    sameSite: "lax",
  });
}

export function toPublicUser(user: { _id: unknown; fullName: string; email: string; role: string }) {
  return {
    id: String(user._id),
    fullName: user.fullName,
    email: user.email,
    role: user.role,
  };
}
