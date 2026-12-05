import { Router } from "express";

import { BusinessController } from "../controller/business.controller";

import {
  authenticate,
  requireSuperAdmin,
} from "../middlewares/auth.middleware";

import { validateUser } from "../middlewares/validate.middleware";
import { z } from "zod";

const router = Router();

const registerBusinessSchema = z.object({
  name: z.string().min(2).max(150),
  type: z.enum([
    "HOTEL",
    "RESTAURANT",
    "CAFE",
    "OTHER",
  ]),
});

router.use(authenticate);

router.post(
  "/",
  validateUser(registerBusinessSchema),
  BusinessController.register
);

/**
 * @swagger
 * /business/profile:
 *   get:
 *     summary: Get business profile
 *     tags: [Business]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Business profile fetched successfully
 *       401:
 *         description: Unauthorized
 */
router.get(
  "/profile",
  BusinessController.myBusinesses
);

router.get(
  "/:businessId",
  BusinessController.getBusiness
);

// Super admin APIs

router.get(
  "/admin/pending",
  requireSuperAdmin,
  BusinessController.pending
);

router.patch(
  "/admin/:businessId/approve",
  requireSuperAdmin,
  BusinessController.approve
);

router.patch(
  "/admin/:businessId/reject",
  requireSuperAdmin,
  BusinessController.reject
);

export default router;