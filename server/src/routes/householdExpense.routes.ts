import { Router } from "express";
import {
  createExpense,
  listExpenseLocations,
  listExpenses,
} from "../controllers/expense.controller";
import { requireAuth } from "../middleware/requireAuth";
import { requireMembership } from "../middleware/requireMembership";
import { validate } from "../middleware/validate";
import { expenseListQuerySchema, expenseSchema } from "../schemas/expense.schema";

const router = Router({ mergeParams: true });

router.use(requireAuth, requireMembership);

router.get("/", validate({ query: expenseListQuerySchema }), listExpenses);
router.get("/locations", listExpenseLocations);
router.post("/", validate({ body: expenseSchema }), createExpense);

export default router;
