import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { requireBusinessAccess } from "../middlewares/business.middleware";
import { requirePermission } from "../middlewares/permission.middleware";
import { createHotelConfigurationSchema, updateHotelConfigurationSchema } from "../validator/hotel-configuration.validation";
import { HotelConfigurationController } from "../controller/hotel-configuration.controller";
import { validateBody } from "../middlewares/validate.middleware";

const router = Router();


/**
 * @swagger
 * /hotels/{businessId}/configuration:
 *   post:
 *     summary: Create hotel configuration
 *     description: Create hotel-specific configuration for a business. Requires authenticated access and hotel.configuration.create permission.
 *     tags: [Hotel Configuration]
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
 *               acceptsDineIn:
 *                 type: boolean
 *                 example: true
 *               acceptsTakeaway:
 *                 type: boolean
 *                 example: true
 *               acceptsDelivery:
 *                 type: boolean
 *                 example: false
 *               taxEnabled:
 *                 type: boolean
 *                 example: true
 *               taxPercentage:
 *                 type: number
 *                 format: float
 *                 example: 5
 *               serviceChargeEnabled:
 *                 type: boolean
 *                 example: false
 *               serviceChargePercentage:
 *                 type: number
 *                 format: float
 *                 example: 0
 *           example:
 *             acceptsDineIn: true
 *             acceptsTakeaway: true
 *             acceptsDelivery: false
 *             taxEnabled: true
 *             taxPercentage: 5
 *             serviceChargeEnabled: false
 *             serviceChargePercentage: 0
 *     responses:
 *       201:
 *         description: Hotel configuration created successfully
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
 *                   example: Hotel configuration created successfully
 *                 data:
 *                   type: object
 *                   description: Created hotel configuration details
 *       400:
 *         description: Invalid business ID or configuration data
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Insufficient hotel configuration permissions
 *       404:
 *         description: Business not found
 *       409:
 *         description: Hotel configuration already exists
 *       500:
 *         description: Internal server error
 */
router.post(
  "/:businessId/configuration",
  authenticate,
  requireBusinessAccess(),
  requirePermission("hotel.configuration.create"),
  validateBody(createHotelConfigurationSchema),
  HotelConfigurationController.create
);


/**
 * @swagger
 * /hotels/{businessId}/configuration:
 *   get:
 *     summary: Get hotel configuration
 *     description: Retrieve the hotel-specific configuration of a business. Requires authenticated access and hotel.configuration.read permission.
 *     tags: [Hotel Configuration]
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
 *         description: Hotel configuration retrieved successfully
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
 *                   example: Hotel configuration retrieved successfully
 *                 data:
 *                   type: object
 *                   description: Hotel configuration details
 *                   example:
 *                     businessId: "550e8400-e29b-41d4-a716-446655440000"
 *                     acceptsDineIn: true
 *                     acceptsTakeaway: true
 *                     acceptsDelivery: false
 *                     taxEnabled: true
 *                     taxPercentage: 5
 *                     serviceChargeEnabled: false
 *                     serviceChargePercentage: 0
 *       400:
 *         description: Invalid business ID
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Insufficient hotel configuration permissions
 *       404:
 *         description: Business or hotel configuration not found
 *       500:
 *         description: Internal server error
 */
router.get(
  "/:businessId/configuration",
  authenticate,
  requireBusinessAccess(),
  requirePermission("hotel.configuration.read"),
  HotelConfigurationController.get
);


/**
 * @swagger
 * /hotels/{businessId}/configuration:
 *   patch:
 *     summary: Update hotel configuration
 *     description: Update the existing hotel-specific configuration of a business. Requires authenticated access and hotel.configuration.update permission.
 *     tags: [Hotel Configuration]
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
 *               acceptsDineIn:
 *                 type: boolean
 *                 example: true
 *               acceptsTakeaway:
 *                 type: boolean
 *                 example: true
 *               acceptsDelivery:
 *                 type: boolean
 *                 example: false
 *               taxEnabled:
 *                 type: boolean
 *                 example: true
 *               taxPercentage:
 *                 type: number
 *                 format: float
 *                 example: 5
 *               serviceChargeEnabled:
 *                 type: boolean
 *                 example: false
 *               serviceChargePercentage:
 *                 type: number
 *                 format: float
 *                 example: 0
 *           example:
 *             acceptsDineIn: true
 *             acceptsTakeaway: true
 *             acceptsDelivery: false
 *             taxEnabled: true
 *             taxPercentage: 5
 *             serviceChargeEnabled: false
 *             serviceChargePercentage: 0
 *     responses:
 *       200:
 *         description: Hotel configuration updated successfully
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
 *                   example: Hotel configuration updated successfully
 *                 data:
 *                   type: object
 *                   description: Updated hotel configuration details
 *       400:
 *         description: Invalid business ID or configuration data
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Insufficient hotel configuration permissions
 *       404:
 *         description: Business or hotel configuration not found
 *       500:
 *         description: Internal server error
 */
router.patch(
  "/:businessId/configuration",
  authenticate,
  requireBusinessAccess(),
  requirePermission("hotel.configuration.update"),
  validateBody(updateHotelConfigurationSchema),
  HotelConfigurationController.update
);

export default router;
