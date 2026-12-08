import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { requireBusinessAccess } from "../middlewares/business.middleware";
import { requirePermission } from "../middlewares/permission.middleware";
import { createHotelConfigurationSchema, updateHotelConfigurationSchema } from "../validator/hotel-configuration.validation";
import { HotelConfigurationController } from "../controller/hotel-configuration.controller";
import { validateBody } from "../middlewares/validate.middleware";

const router = Router();

router.post(
  "/:businessId/configuration",
  authenticate,
  requireBusinessAccess(),
  requirePermission("hotel.configuration.create"),
  validateBody(createHotelConfigurationSchema),
  HotelConfigurationController.create
);

router.get(
  "/:businessId/configuration",
  authenticate,
  requireBusinessAccess(),
  requirePermission("hotel.configuration.read"),
  HotelConfigurationController.get
);

router.patch(
  "/:businessId/configuration",
  authenticate,
  requireBusinessAccess(),
  requirePermission("hotel.configuration.update"),
  validateBody(updateHotelConfigurationSchema),
  HotelConfigurationController.update
);

export default router;
