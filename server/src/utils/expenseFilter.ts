import { Types } from "mongoose";
import { AppError } from "./AppError";

export type ExpenseQuery = {
  q?: string;
  category?: string;
  paidBy?: string;
  from?: string;
  to?: string;
};

export function buildExpenseFilter(householdId: string, query: ExpenseQuery) {
  const filter: Record<string, unknown> = {
    household: new Types.ObjectId(householdId),
  };

  if (query.q && query.q.trim() !== "") {
    filter.$text = { $search: query.q.trim() };
  }

  if (query.category) {
    filter.category = query.category;
  }

  if (query.paidBy) {
    filter.paidBy = new Types.ObjectId(query.paidBy);
  }

  if (query.from || query.to) {
    const from = query.from ? new Date(query.from) : undefined;
    const to = query.to ? new Date(query.to) : undefined;

    if (from && to && from > to) {
      throw new AppError(400, "'from' date must be before 'to' date");
    }

    const dateFilter: Record<string, Date> = {};
    if (from) dateFilter.$gte = from;
    if (to) dateFilter.$lte = to;
    filter.date = dateFilter;
  }

  return filter;
}
