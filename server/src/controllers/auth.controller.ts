import bcrypt from "bcrypt";
import { Request, Response } from "express";
import { User } from "../models/User";
import { AppError } from "../utils/AppError";
import { setAuthCookie, signToken, toPublicUser } from "../utils/auth";

export async function register(req: Request, res: Response){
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