import { z } from "zod";
import { EXPENSE_CATEGORIES } from "../models/Expense";
import { objectId } from "./common.schema";

export const expenseSchema = z
  .object({
    title: z.string().trim().min(2, "Title must be at least 2 characters").max(100),
    description: z.string().trim().max(500).optional(),
    category: z.enum(EXPENSE_CATEGORIES),
    amountAgorot: z.number().int("Amount must be in whole agorot").positive("Amount must be positive"),
    date: z.coerce.date(),
    paidBy: objectId,
    split: z.enum(["equal", "custom"]).default("equal"),
    participants: z.array(objectId).min(1).optional(),
    shares: z
      .array(
        z.object({
          user: objectId,
          amountAgorot: z.number().int().min(0),
        })
      )
      .optional(),
    location: z
      .object({
        name: z.string().trim().max(100).optional(),
        address: z.string().trim().max(200).optional(),
        lat: z.number().min(-90).max(90).optional(),
        lng: z.number().min(-180).max(180).optional(),
      })
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.split !== "custom") return;

    if (!data.shares || data.shares.length === 0) {
      ctx.addIssue({
        code: "custom",
        path: ["shares"],
        message: "Custom split needs shares",
      });
      return;
    }

    const total = data.shares.reduce((sum, share) => sum + share.amountAgorot, 0);
    if (total !== data.amountAgorot) {
      ctx.addIssue({
        code: "custom",
        path: ["shares"],
        message: "The shares must add up to the expense amount",
      });
    }
  });

export type ExpenseInput = z.infer<typeof expenseSchema>;

const emptyToUndefined = (value: unknown) => (value === "" ? undefined : value);

export const expenseListQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  category: z.preprocess(emptyToUndefined, z.enum(EXPENSE_CATEGORIES).optional()),
  paidBy: z.preprocess(emptyToUndefined, objectId.optional()),
  from: z.preprocess(emptyToUndefined, z.iso.date().optional()),
  to: z.preprocess(emptyToUndefined, z.iso.date().optional()),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export type ExpenseListQuery = z.infer<typeof expenseListQuerySchema>;
