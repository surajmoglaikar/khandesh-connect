import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { requireBusinessAccess } from "../middlewares/business.middleware";
import { validateBody } from "../middlewares/validate.middleware";
import { BusinessRole } from "../models/business-membership.model";
import { MemberController } from "../controller/member.controller";
import { roleSchema } from "../validator/invitation.validation";

const router = Router();

// List business members
router.get(
  "/:businessId/members",
  authenticate,
  requireBusinessAccess([
    BusinessRole.OWNER,
    BusinessRole.MANAGER,
  ]),
  MemberController.list
);

// Change member role - OWNER only
router.patch(
  "/:businessId/members/:memberId/role",
  authenticate,
  requireBusinessAccess([
    BusinessRole.OWNER,
  ]),
  validateBody(roleSchema),
  MemberController.updateRole
);

// Deactivate member
router.patch(
  "/:businessId/members/:memberId/deactivate",
  authenticate,
  requireBusinessAccess([
    BusinessRole.OWNER,
    BusinessRole.MANAGER,
  ]),
  MemberController.deactivate
);

// Activate member
router.patch(
  "/:businessId/members/:memberId/activate",
  authenticate,
  requireBusinessAccess([
    BusinessRole.OWNER,
    BusinessRole.MANAGER,
  ]),
  MemberController.activate
);

export default router;
