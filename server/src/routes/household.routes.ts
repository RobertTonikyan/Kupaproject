import { Router } from "express";
import {
  createHousehold,
  deleteHousehold,
  getHousehold,
  joinHousehold,
  listMyHouseholds,
  regenerateInviteCode,
  removeMember,
  updateHousehold,
} from "../controllers/household.controller";
import { requireAuth } from "../middleware/requireAuth";
import { requireHouseholdOwner, requireMembership } from "../middleware/requireMembership";
import { validate } from "../middleware/validate";
import { householdSchema, joinHouseholdSchema } from "../schemas/household.schema";

const router = Router();

router.use(requireAuth);

router.get("/", listMyHouseholds);
router.post("/", validate({ body: householdSchema }), createHousehold);
router.post("/join", validate({ body: joinHouseholdSchema }), joinHousehold);

router.get("/:id", requireMembership, getHousehold);
router.patch(
  "/:id",
  requireMembership,
  requireHouseholdOwner,
  validate({ body: householdSchema.partial() }),
  updateHousehold
);
router.delete("/:id", requireMembership, requireHouseholdOwner, deleteHousehold);
router.post("/:id/invite-code", requireMembership, requireHouseholdOwner, regenerateInviteCode);
router.delete("/:id/members/:userId", requireMembership, removeMember);

export default router;