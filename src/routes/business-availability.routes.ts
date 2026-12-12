import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { requirePermission } from "../middlewares/permission.middleware";
import { requireBusinessAccess } from "../middlewares/business.middleware";
import { BusinessAvailabilityController } from "../controller/business-availability.controller";
const router = Router();


/**
 * @swagger
 * /business-availability/{businessId}/availability:
 *   get:
 *     summary: Get business availability
 *     description: Retrieve the availability configuration of a business. Requires authenticated access and business.view permission.
 *     tags: [Business Availability]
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
 *         description: Business availability retrieved successfully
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
 *                   example: Business availability retrieved successfully
 *                 data:
 *                   type: object
 *                   description: Business availability configuration
 *                   example:
 *                     businessId: "550e8400-e29b-41d4-a716-446655440000"
 *                     isAvailable: true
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
  "/:businessId/availability",
  authenticate,
  requireBusinessAccess(),
  requirePermission("business.view"),
  BusinessAvailabilityController.getAvailability
);


/**
 * @swagger
 * /business-availability/{businessId}/availability:
 *   patch:
 *     summary: Update business availability
 *     description: Update the availability configuration of a business. Requires authenticated access and business.update permission.
 *     tags: [Business Availability]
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
 *               isAvailable:
 *                 type: boolean
 *                 description: Business availability status
 *                 example: true
 *             required:
 *               - isAvailable
 *     responses:
 *       200:
 *         description: Business availability updated successfully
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
 *                   example: Business availability updated successfully
 *                 data:
 *                   type: object
 *                   description: Updated business availability configuration
 *                   example:
 *                     businessId: "550e8400-e29b-41d4-a716-446655440000"
 *                     isAvailable: true
 *       400:
 *         description: Invalid business ID or request body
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
  "/:businessId/availability",
  authenticate,
  requireBusinessAccess(),
  requirePermission("business.update"),
  BusinessAvailabilityController.updateAvailability
);

export default router;
