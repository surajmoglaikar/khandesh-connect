import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { requirePermission } from "../middlewares/permission.middleware";
import { requireBusinessAccess } from "../middlewares/business.middleware";
import { BusinessOperatingHoursController } from "../controller/business-operating-hours.controller";

const router = Router();

router.get(
  "/:businessId/operating-hours",
  authenticate,
  requireBusinessAccess(),
  requirePermission("business.view"),
  BusinessOperatingHoursController.getSchedule
);

router.put(
  "/:businessId/operating-hours",
  authenticate,
  requireBusinessAccess(),
  requirePermission("business.update"),
  BusinessOperatingHoursController.updateSchedule
);

export default router;
