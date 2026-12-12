import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { requirePermission } from "../middlewares/permission.middleware";
import { requireBusinessAccess } from "../middlewares/business.middleware";
import { BusinessOperatingHoursController } from "../controller/business-operating-hours.controller";

const router = Router();


/**
 * @swagger
 * /business-operating/{businessId}/operating-hours:
 *   get:
 *     summary: Get business operating hours
 *     description: Retrieve the weekly operating hours schedule of a business. Requires authenticated access and business.view permission.
 *     tags: [Business Operating Hours]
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
 *         description: Business operating hours retrieved successfully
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
 *                   example: Business operating hours retrieved successfully
 *                 data:
 *                   type: array
 *                   description: Weekly operating hours schedule
 *                   items:
 *                     type: object
 *                     properties:
 *                       day:
 *                         type: string
 *                         example: MONDAY
 *                       isOpen:
 *                         type: boolean
 *                         example: true
 *                       openTime:
 *                         type: string
 *                         example: "09:00"
 *                       closeTime:
 *                         type: string
 *                         example: "22:00"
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
  "/:businessId/operating-hours",
  authenticate,
  requireBusinessAccess(),
  requirePermission("business.view"),
  BusinessOperatingHoursController.getSchedule
);


/**
 * @swagger
 * /business-operating/{businessId}/operating-hours:
 *   put:
 *     summary: Update business operating hours
 *     description: Create or update the weekly operating hours schedule of a business. Requires authenticated access and business.update permission.
 *     tags: [Business Operating Hours]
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
 *             required:
 *               - schedule
 *             properties:
 *               schedule:
 *                 type: array
 *                 description: Weekly operating hours schedule
 *                 items:
 *                   type: object
 *                   required:
 *                     - day
 *                     - isOpen
 *                   properties:
 *                     day:
 *                       type: string
 *                       enum:
 *                         - MONDAY
 *                         - TUESDAY
 *                         - WEDNESDAY
 *                         - THURSDAY
 *                         - FRIDAY
 *                         - SATURDAY
 *                         - SUNDAY
 *                       example: MONDAY
 *                     isOpen:
 *                       type: boolean
 *                       example: true
 *                     openTime:
 *                       type: string
 *                       format: time
 *                       example: "09:00"
 *                     closeTime:
 *                       type: string
 *                       format: time
 *                       example: "22:00"
 *           example:
 *             schedule:
 *               - day: MONDAY
 *                 isOpen: true
 *                 openTime: "09:00"
 *                 closeTime: "22:00"
 *               - day: TUESDAY
 *                 isOpen: true
 *                 openTime: "09:00"
 *                 closeTime: "22:00"
 *               - day: WEDNESDAY
 *                 isOpen: true
 *                 openTime: "09:00"
 *                 closeTime: "22:00"
 *               - day: THURSDAY
 *                 isOpen: true
 *                 openTime: "09:00"
 *                 closeTime: "22:00"
 *               - day: FRIDAY
 *                 isOpen: true
 *                 openTime: "09:00"
 *                 closeTime: "22:00"
 *               - day: SATURDAY
 *                 isOpen: true
 *                 openTime: "09:00"
 *                 closeTime: "23:00"
 *               - day: SUNDAY
 *                 isOpen: false
 *     responses:
 *       200:
 *         description: Business operating hours updated successfully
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
 *                   example: Business operating hours updated successfully
 *                 data:
 *                   type: array
 *                   description: Updated weekly operating hours schedule
 *       400:
 *         description: Invalid business ID or invalid operating hours data
 *       401:
 *         description: Unauthorized - Authentication required
 *       403:
 *         description: Forbidden - Insufficient business permissions
 *       404:
 *         description: Business not found
 *       500:
 *         description: Internal server error
 */
router.put(
  "/:businessId/operating-hours",
  authenticate,
  requireBusinessAccess(),
  requirePermission("business.update"),
  BusinessOperatingHoursController.updateSchedule
);

export default router;
