import { Router } from "express";
import { createExpense } from "../controllers/expense.controller";
import { requireAuth } from "../middleware/requireAuth";
import { requireMembership } from "../middleware/requireMembership";
import { validate } from "../middleware/validate";
import { expenseSchema } from "../schemas/expense.schema";

const router = Router({mergeParams: true});

router.use(requireAuth, requireMembership);

router.post("/", validate({body: expenseSchema }), createExpense);

export default router;