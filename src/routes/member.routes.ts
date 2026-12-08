import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { requireBusinessAccess } from "../middlewares/business.middleware";
import { validateBody } from "../middlewares/validate.middleware";
import { BusinessRole } from "../models/business-membership.model";
import { MemberController } from "../controller/member.controller";
import { roleSchema } from "../validator/invitation.validation";
import { requirePermission } from "../middlewares/permission.middleware";

const router = Router();

/**
 * @swagger
 * /business-member/:businessId/members:
 *   get:
 *     summary: Get business members
 *     tags: [Business Members]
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
 *         description: Business members fetched successfully
 *       401:
 *         description: Unauthorized
 */
// List business members
router.get(
  "/:businessId/members",
  authenticate,
  requireBusinessAccess(),
  MemberController.list
);

/**
 * @swagger
 * /api/v1/businesses/{businessId}/members/{memberId}/role:
 *   patch:
 *     summary: Update business member role
 *     description: >
 *       Updates the role of an existing business member.
 *       Only users with the OWNER role can perform this operation.
 *     tags:
 *       - Business Members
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
 *       - in: path
 *         name: memberId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Business membership ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - role
 *             properties:
 *               role:
 *                 type: string
 *                 enum:
 *                   - MANAGER
 *                   - STAFF
 *                 example: MANAGER
 *     responses:
 *       200:
 *         description: Member role updated successfully
 *       400:
 *         description: Invalid request body or role
 *       401:
 *         description: Unauthorized - Invalid or missing access token
 *       403:
 *         description: Forbidden - Only business owners can update member roles
 *       404:
 *         description: Business or member not found
 *       500:
 *         description: Internal server error
 */
// Change member role - OWNER only
router.patch(
  "/:businessId/members/:memberId/role",
  authenticate,
  requireBusinessAccess(),
  requirePermission("member.update_role"),
  validateBody(roleSchema),
  MemberController.updateRole
);

/**
 * @swagger
 * /api/v1/businesses/{businessId}/members/{memberId}/deactivate:
 *   patch:
 *     summary: Deactivate business member
 *     description: >
 *       Deactivates an existing member from a business.
 *       Only OWNER and MANAGER roles can perform this operation.
 *       Deactivated members will no longer have access to the business.
 *     tags:
 *       - Business Members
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
 *       - in: path
 *         name: memberId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Business membership ID
 *     responses:
 *       200:
 *         description: Business member deactivated successfully
 *       400:
 *         description: Invalid request or member cannot be deactivated
 *       401:
 *         description: Unauthorized - Invalid or missing access token
 *       403:
 *         description: Forbidden - Insufficient business permissions
 *       404:
 *         description: Business or member not found
 *       500:
 *         description: Internal server error
 */
// Deactivate member
router.patch(
  "/:businessId/members/:memberId/deactivate",
  authenticate,
  requireBusinessAccess(),
  MemberController.deactivate
);

/**
 * @swagger
 * /api/v1/businesses/{businessId}/members/{memberId}/activate:
 *   patch:
 *     summary: Activate business member
 *     description: >
 *       Reactivates a previously deactivated business member.
 *       Only OWNER and MANAGER roles can perform this operation.
 *       Once activated, the member regains access to the business
 *       according to their assigned role.
 *     tags:
 *       - Business Members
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
 *       - in: path
 *         name: memberId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Business membership ID
 *     responses:
 *       200:
 *         description: Business member activated successfully
 *       400:
 *         description: Invalid request or member is already active
 *       401:
 *         description: Unauthorized - Invalid or missing access token
 *       403:
 *         description: Forbidden - Insufficient business permissions
 *       404:
 *         description: Business or member not found
 *       500:
 *         description: Internal server error
 */
// Activate member
router.patch(
  "/:businessId/members/:memberId/activate",
  authenticate,
  requireBusinessAccess(),
  MemberController.activate
);

export default router;
