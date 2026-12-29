import { Router } from "express";
import { deleteExpense, getExpense, updateExpense } from "../controllers/expense.controller";
import { requireAuth } from "../middleware/requireAuth";
import { validate } from "../middleware/validate";
import { expenseSchema } from "../schemas/expense.schema";

const router = Router();

router.use(requireAuth);

router.get("/:id", getExpense);
router.patch("/:id", validate({ body: expenseSchema }), updateExpense);
router.delete("/:id", deleteExpense);

export default router;