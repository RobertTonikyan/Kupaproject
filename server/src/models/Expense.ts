import { InferSchemaType, Schema, model } from "mongoose";

export const EXPENSE_CATEGORIES = ["groceries", "rent", "bills", "home", "fun", "other"] as const;

const expenseSchema = new Schema(
  {
    household: { type: Schema.Types.ObjectId, ref: "Household", required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    category: { type: String, enum: EXPENSE_CATEGORIES, default: "other" },
    amountAgorot: { type: Number, required: true, min: 1 },
    date: { type: Date, required: true },
    paidBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    split: { type: String, enum: ["equal", "custom"], default: "equal" },
    shares: [
      {
        _id: false,
        user: { type: Schema.Types.ObjectId, ref: "User", required: true },
        amountAgorot: { type: Number, required: true, min: 0 },
      },
    ],
    location: {
      name: String,
      address: String,
      lat: Number,
      lng: Number,
    },
    receipt: { type: Schema.Types.ObjectId, ref: "Document" },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true }
);

expenseSchema.index({ title: "text", description: "text" }, { default_language: "none" });
expenseSchema.index({ household: 1, date: -1 });

export type ExpenseType = InferSchemaType<typeof expenseSchema>;

export const Expense = model("Expense", expenseSchema);
