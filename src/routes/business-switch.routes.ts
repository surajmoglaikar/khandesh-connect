import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { switchBusiness } from "../controller/business-switch.controller";

const router = Router();

router.post(
  "/:businessId/switch",
  authenticate,
  switchBusiness
);

export default router;
