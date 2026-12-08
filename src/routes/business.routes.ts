import { Router } from "express";
import { BusinessController } from "../controller/business.controller";
import {
  authenticate,
  requireSuperAdmin,
} from "../middlewares/auth.middleware";
import { validateBody } from "../middlewares/validate.middleware";
import { registerBusinessSchema } from "../validator/business.validation";

const router = Router();
router.use(authenticate);

/**
 * @swagger
 * /business/register:
 *   post:
 *     summary: register
 *     tags: [Business]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - type
 *             properties:
 *               name:
 *                 type: string
 *               type:
 *                 type: string
 *                 example: HOTEL
 *     responses:
 *       200:
 *         description: register
 *       400:
 *         description: Invalid name
 *       500:
 *         description: Internal server error
 */
router.post(
  "/",
  validateBody(registerBusinessSchema),
  BusinessController.register,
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
router.get("/profile", BusinessController.myBusinesses);

/**
 * @swagger
 * /business/{businessId}:
 *   get:
 *     summary: Get business details by ID
 *     tags: [Business]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: businessId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Unique business ID
 *     responses:
 *       200:
 *         description: Business details fetched successfully
 *       400:
 *         description: Invalid business ID
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Business not found
 */
router.get("/:businessId", BusinessController.getBusiness);

// Super admin APIs

/**
 * @swagger
 * /business/admin/pending:
 *   get:
 *     summary: Get business
 *     tags: [Business]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Business profile fetched successfully
 *       401:
 *         description: Unauthorized
 */
router.get("/admin/pending", requireSuperAdmin, BusinessController.pending);

/**
 * @swagger
 * /business/admin/{businessId}/approve:
 *   patch:
 *     summary: Approve business
 *     tags: [Business]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: businessId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Unique business ID
 *     responses:
 *       200:
 *         description: Business approved successfully
 *       400:
 *         description: Invalid business ID or business status
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Super Admin access required
 *       404:
 *         description: Business not found
 */
router.patch(
  "/admin/:businessId/approve",
  requireSuperAdmin,
  BusinessController.approve,
);

/**
 * @swagger
 * /business/admin/{businessId}/reject:
 *   patch:
 *     summary: Reject business
 *     tags: [Business]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: businessId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Unique business ID
 *     responses:
 *       200:
 *         description: Business rejected successfully
 *       400:
 *         description: Invalid business ID or business status
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden - Super Admin access required
 *       404:
 *         description: Business not found
 */
router.patch(
  "/admin/:businessId/reject",
  requireSuperAdmin,
  BusinessController.reject,
);

router.post(
  "/:businessId/switch",
  BusinessController.switchBusiness
);

export default router;
