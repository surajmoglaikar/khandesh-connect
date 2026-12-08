import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { switchBusiness } from "../controller/business-switch.controller";

const router = Router();

/**
 * @swagger
 * /business-switch/:businessId/switch:
 *   post:
 *     summary: business switch
 *     tags: [Business Switch]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - businessId
 *             properties:
 *               businessId:
 *                 type: string
 *                 example:
 *     responses:
 *       200:
 *         description: business switch successfully
 *       400:
 *         description: 
 *       500:
 *         description: Internal server error
 */
router.post(
  "/:businessId/switch",
  authenticate,
  switchBusiness
);

export default router;
