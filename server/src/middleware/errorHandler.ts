import { NextFunction, Request, Response } from "express";
import mongoose from "mongoose";
import { ZodError } from "zod";
import { AppError } from "../utils/AppError";

export function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction){
    if (err instanceof AppError){
        return res.status(err.statusCode).json({error: err.message});
    }

    if (err instanceof ZodError) {
        return res.status(400).json({error: err.issues[0]?.message ?? "Invalid input"});
    }

    if (err instanceof mongoose.Error.CastError){
        return res.status(404).json({error: "Resource not found"});
    }

    if (typeof err === "object" && err != null && "code" in err && err.code === 11000) {
        return res.status(409).json({error: "Resource already exists"});
    }

    req.log?.error(err);
    res.status(500).json({error: "Somthing went wrong"});
    
}