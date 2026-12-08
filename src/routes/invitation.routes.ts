import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { requireBusinessAccess } from "../middlewares/business.middleware";
import { validateBody } from "../middlewares/validate.middleware";
import { InvitationController } from "../controller/invitation.controller";
import { acceptSchema, inviteSchema } from "../validator/invitation.validation";

const router = Router();

/**
 * @swagger
 * /business-invitation/:businessId/invitations:
 *   post:
 *     summary: business invitations
 *     tags: [Business Invitations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - role
 *             properties:
 *               email:
 *                 type: string
 *                 example:
 *               role:
 *                 type: string
 *                 example:
 *     responses:
 *       200:
 *         description: business invitations successfully
 *       400:
 *         description: 
 *       500:
 *         description: Internal server error
 */
router.post(
  "/:businessId/invitations",
  authenticate,
  requireBusinessAccess(),
  validateBody(inviteSchema),
  InvitationController.invite
);

/**
 * @swagger
 * /business-invitation/invitations/accept:
 *   post:
 *     summary: business invitations accept
 *     tags: [Business Invitations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *             properties:
 *               token:
 *                 type: string
 *                 example:
 *     responses:
 *       200:
 *         description: business invitations accept successfully
 *       400:
 *         description: 
 *       500:
 *         description: Internal server error
 */
router.post(
  "/invitations/accept",
  authenticate,
  validateBody(acceptSchema),
  InvitationController.accept
);

export default router;