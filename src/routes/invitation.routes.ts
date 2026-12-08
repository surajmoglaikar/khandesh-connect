import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { requireBusinessAccess } from "../middlewares/business.middleware";
import { BusinessRole } from "../models/business-membership.model";
import { validateBody } from "../middlewares/validate.middleware";
import { InvitationController } from "../controller/invitation.controller";
import { acceptSchema, inviteSchema } from "../validator/invitation.validation";

const router = Router();

router.post(
  "/:businessId/invitations",
  authenticate,
  requireBusinessAccess([
    BusinessRole.OWNER,
    BusinessRole.MANAGER,
  ]),
  validateBody(inviteSchema),
  InvitationController.invite
);

router.post(
  "/invitations/accept",
  authenticate,
  validateBody(acceptSchema),
  InvitationController.accept
);

export default router;