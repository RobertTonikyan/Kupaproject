import { NextFunction, Request, Response } from "express";
import { Household } from "../models/Household";
import { Membership } from "../models/Membership";
import { AppError } from "../utils/AppError";

export async function requireMembership(req: Request, res: Response, next:NextFunction) {
    const household = await Household.findById(req.params.id);
    if (!household) {
        throw new AppError(404, "Household not found");
    }

    const membership = await Membership.findOne({
        household: household._id,
        user: req.user!.id
    });
    if (!membership) {
        throw new AppError(403, "You are not a member of this household");
    }

    req.household = household;
    req.membershipRole = membership.role;
    next();
}

export function requireHouseholdOwner(req: Request, res: Response, next: NextFunction) {
    if(req.membershipRole !== "owner") {
        throw new AppError(403, "Only the household owner can do this");
    }
    next()
}