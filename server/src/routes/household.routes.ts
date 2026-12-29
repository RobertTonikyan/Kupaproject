import { Router } from "express";
import { createHousehold, listMyHouseholds } from "../controllers/household.controller";
import { requireAuth } from "../middleware/requireAuth";
import { validate } from "../middleware/validate";
import { householdSchema } from "../schemas/household.schema";

const router = Router();

router.use(requireAuth);

router.get("/", listMyHouseholds);
router.post("/", validate({ body: householdSchema}), createHousehold);

export default router;