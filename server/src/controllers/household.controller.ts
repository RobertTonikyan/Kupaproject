import { Request, Response } from "express";
import { Household } from "../models/Household";
import { Membership } from "../models/Membership";
import { AppError } from "../utils/AppError";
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

export async function getHousehold(req: Request, res: Response) {
  const members = await Membership.find({ household: req.household!._id })
    .populate("user", "fullName email")
    .sort({ createdAt: 1 });

  res.json({
    household: req.household,
    role: req.membershipRole,
    members: members.map((m) => ({ user: m.user, role: m.role })),
  });
}

export async function updateHousehold(req: Request, res: Response) {
  const household = req.household!;
  household.set(req.body);
  await household.save();

  res.json({ household });
}

export async function deleteHousehold(req: Request, res: Response) {
  const householdId = req.household!._id;

  await Membership.deleteMany({ household: householdId });
  await Household.deleteOne({ _id: householdId });

  res.status(204).end();
}

export async function joinHousehold(req: Request, res: Response) {
  const household = await Household.findOne({ inviteCode: req.body.inviteCode });
  if (!household) {
    throw new AppError(404, "Invite code not found");
  }

  try {
    await Membership.create({ household: household._id, user: req.user!.id, role: "member" });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === 11000) {
      throw new AppError(409, "You are already a member of this household");
    }
    throw error;
  }

  res.json({ household, role: "member" });
}

export async function regenerateInviteCode(req: Request, res: Response) {
  const household = req.household!;
  household.inviteCode = generateInviteCode();
  await household.save();

  res.json({ inviteCode: household.inviteCode });
}

export async function removeMember(req: Request, res: Response) {
  const { userId } = req.params;
  const isSelf = userId === req.user!.id;

  if (!isSelf && req.membershipRole !== "owner") {
    throw new AppError(403, "Only the household owner can remove members");
  }

  const membership = await Membership.findOne({ household: req.household!._id, user: userId });
  if (!membership) {
    throw new AppError(404, "Member not found");
  }

  if (membership.role === "owner") {
    throw new AppError(400, "The owner cannot leave the household. Delete it instead");
  }

  await membership.deleteOne();
  res.status(204).end();
}
