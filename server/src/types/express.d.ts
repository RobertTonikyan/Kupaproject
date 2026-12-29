import "express";
import { HydratedDocument } from "mongoose";
import { HouseholdType } from "../models/Household";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: "user" | "admin";
      };
      household?: HydratedDocument<HouseholdType>;
      membershipRole?: "owner" | "member";
    }
  }
}
