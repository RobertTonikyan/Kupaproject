import { Request, Response } from "express";
import { Household } from "../models/Household";
import { Membership } from "../models/Membership";
import { generateInviteCode } from "../utils/inviteCode";

export async function listMyHouseholds(req: Request, res: Response) {
  const memberships = await Membership.find({ user: req.user!.id }).populate("household");

  const households = memberships.map((membership) => ({
    household: membership.household,
    role: membership.role,
  }));

  res.json({ items: households });
}

export async function createHousehold(req: Request, res: Response) {
  const household = await Household.create({
    ...req.body,
    inviteCode: generateInviteCode(),
    createdBy: req.user!.id,
  });

  await Membership.create({
    household: household._id,
    user: req.user!.id,
    role: "owner",
  });

  res.status(201).json({ household, role: "owner" });
}