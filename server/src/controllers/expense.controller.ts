import { Request, Response } from "express";
import { Types } from "mongoose";
import { Expense } from "../models/Expense";
import { Membership } from "../models/Membership";
import { ExpenseInput, ExpenseListQuery } from "../schemas/expense.schema";
import { AppError } from "../utils/AppError";
import { buildExpenseFilter } from "../utils/expenseFilter";
import { canManageExpense, splitEqually } from "../utils/money";

async function getMemberIds(householdId: Types.ObjectId | string) {
  const memberships = await Membership.find({ household: householdId });
  return memberships.map((m) => String(m.user));
}

function buildShares(input: ExpenseInput, memberIds: string[]) {
  if (!memberIds.includes(input.paidBy)) {
    throw new AppError(400, "paidBy must be a member of the household");
  }

  const shares =
    input.split === "custom"
      ? input.shares!
      : splitEqually(input.amountAgorot, input.participants ?? memberIds);

  for (const share of shares) {
    if (!memberIds.includes(share.user)) {
      throw new AppError(400, "Every share must belong to a member of the household");
    }
  }

  return shares;
}

async function loadExpenseForUser(expenseId: string, userId: string) {
  const expense = await Expense.findById(expenseId);
  if (!expense) {
    throw new AppError(404, "Expense not found");
  }

  const membership = await Membership.findOne({ household: expense.household, user: userId });
  if (!membership) {
    throw new AppError(403, "You are not a member of this household");
  }

  return { expense, role: membership.role };
}

export async function listExpenses(req: Request, res: Response) {
  const { page, limit, ...filters } = res.locals.query as ExpenseListQuery;
  const filter = buildExpenseFilter(String(req.household!._id), filters);

  const [items, total, sums] = await Promise.all([
    Expense.find(filter)
      .sort({ date: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate("paidBy", "fullName"),
    Expense.countDocuments(filter),
    Expense.aggregate<{ sum: number }>([
      { $match: filter },
      { $group: { _id: null, sum: { $sum: "$amountAgorot" } } },
    ]),
  ]);

  res.json({
    items,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    sumAgorot: sums[0]?.sum ?? 0,
  });
}

export async function listExpenseLocations(req: Request, res: Response) {
  const items = await Expense.find({
    household: req.household!._id,
    "location.lat": { $exists: true },
    "location.lng": { $exists: true },
  })
    .select("title amountAgorot date location")
    .sort({ date: -1 })
    .limit(200);

  res.json({ items });
}

export async function createExpense(req: Request, res: Response) {
  const input = req.body as ExpenseInput;
  const memberIds = await getMemberIds(req.household!._id);
  const shares = buildShares(input, memberIds);

  const expense = await Expense.create({
    ...input,
    shares,
    household: req.household!._id,
    createdBy: req.user!.id,
  });

  res.status(201).json({ expense });
}

export async function getExpense(req: Request, res: Response) {
  const { expense, role } = await loadExpenseForUser(String(req.params.id), req.user!.id);

  await expense.populate([
    { path: "paidBy", select: "fullName email" },
    { path: "shares.user", select: "fullName email" },
  ]);

  const canManage = canManageExpense(
    req.user!.id,
    { paidBy: String(expense.paidBy._id), createdBy: String(expense.createdBy) },
    role
  );

  res.json({ expense, canManage });
}

export async function updateExpense(req: Request, res: Response) {
  const { expense, role } = await loadExpenseForUser(String(req.params.id), req.user!.id);

  const allowed = canManageExpense(
    req.user!.id,
    { paidBy: String(expense.paidBy), createdBy: String(expense.createdBy) },
    role
  );
  if (!allowed) {
    throw new AppError(403, "Only the payer or the owner can edit this expense");
  }

  const input = req.body as ExpenseInput;
  const memberIds = await getMemberIds(expense.household);
  const shares = buildShares(input, memberIds);

  expense.set({ ...input, shares });
  await expense.save();

  res.json({ expense });
}

export async function deleteExpense(req: Request, res: Response) {
  const { expense, role } = await loadExpenseForUser(String(req.params.id), req.user!.id);

  const allowed = canManageExpense(
    req.user!.id,
    { paidBy: String(expense.paidBy), createdBy: String(expense.createdBy) },
    role
  );
  if (!allowed) {
    throw new AppError(403, "Only the payer or the owner can delete this expense");
  }

  await expense.deleteOne();
  res.status(204).end();
}
