import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { requirePermission } from "../middlewares/permission.middleware";
import { requireBusinessAccess } from "../middlewares/business.middleware";
import { BusinessAvailabilityController } from "../controller/business-availability.controller";
const router = Router();

router.get(
  "/:businessId/availability",
  authenticate,
  requireBusinessAccess(),
  requirePermission("business.view"),
  BusinessAvailabilityController.getAvailability
);

router.patch(
  "/:businessId/availability",
  authenticate,
  requireBusinessAccess(),
  requirePermission("business.update"),
  BusinessAvailabilityController.updateAvailability
);

export default router;
