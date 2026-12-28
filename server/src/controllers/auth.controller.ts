import bcrypt from "bcrypt";
import { Request, Response } from "express";
import { User } from "../models/User";
import { AppError } from "../utils/AppError";
import { clearAuthCookie, setAuthCookie, signToken, toPublicUser } from "../utils/auth";

export async function register(req: Request, res: Response) {
  const { fullName, email, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new AppError(409, "Email is already registered");
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ fullName, email, passwordHash });

  const token = signToken(String(user._id), user.role);
  setAuthCookie(res, token);

  res.status(201).json({ user: toPublicUser(user) });
}

export async function login(req: Request, res: Response) {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+passwordHash");
  const isValid = user ? await bcrypt.compare(password, user.passwordHash) : false;

  if (!user || !isValid) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = signToken(String(user._id), user.role);
  setAuthCookie(res, token);

  res.json({ user: toPublicUser(user) });
}

export function logout(req: Request, res: Response) {
  clearAuthCookie(res);
  res.json({ message: "Logged out" });
}

export async function me(req: Request, res: Response) {
  const user = await User.findById(req.user!.id);
  if (!user) {
    throw new AppError(401, "User no longer exists");
  }

  res.json({ user: toPublicUser(user) });
}
