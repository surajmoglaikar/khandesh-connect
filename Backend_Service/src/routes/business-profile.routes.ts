import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { requirePermission } from "../middlewares/permission.middleware";
import { requireBusinessAccess } from "../middlewares/business.middleware";
import { BusinessProfileController } from "../controller/business-profile.controller";

const router = Router();

/**
 * @swagger
 * /business-profile/:businessId/profile:
 *   get:
 *     summary: Get business profile
 *     description: Retrieve the profile details of a business. Requires authenticated access and business.view permission.
 *     tags: [Business Profile]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: businessId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Business ID
 *     responses:
 *       200:
 *         description: Business profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Business profile retrieved successfully
 *                 data:
 *                   type: object
 *                   description: Business profile details
 *       400:
 *         description: Invalid business ID
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Insufficient business permissions
 *       404:
 *         description: Business not found
 *       500:
 *         description: Internal server error
 */
router.get(
  "/:businessId/profile",
  authenticate,
  requireBusinessAccess(),
  requirePermission("business.view"),
  BusinessProfileController.getProfile
);

/**
 * @swagger
 * /business-profile/:businessId/profile:
 *   patch:
 *     summary: Update business profile
 *     description: Update business profile details. Requires authenticated access and business.update permission.
 *     tags: [Business Profile]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: businessId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Business ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: ABC Restaurant
 *               description:
 *                 type: string
 *                 example: Family restaurant serving Indian cuisine
 *               phone:
 *                 type: string
 *                 example: "9876543210"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: restaurant@example.com
 *               address:
 *                 type: string
 *                 example: Dhule, Maharashtra
 *               logo:
 *                 type: string
 *                 example: https://example.com/logo.png
 *     responses:
 *       200:
 *         description: Business profile updated successfully
 *       400:
 *         description: Invalid request data
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Insufficient business permissions
 *       404:
 *         description: Business not found
 *       500:
 *         description: Internal server error
 */
router.patch(
  "/:businessId/profile",
  authenticate,
  requireBusinessAccess(),
  requirePermission("business.update"),
  BusinessProfileController.updateProfile
);

export default router;
