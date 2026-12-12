import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware";
import { NotificationController } from "../controller/notification.controller";

const router = Router();
router.use(authenticate);

/**
 * @swagger
 * /notification:
 *   get:
 *     summary: Get Notifications
 *     tags: [Notification]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Notifications fetched successfully
 *       401:
 *         description: Unauthorized
 */
router.get("/", NotificationController.getNotifications);

/**
 * @swagger
 * /notification/mark-all-read:
 *   post:
 *     summary: Mark all notifications as read
 *     description: >
 *       Marks all unread notifications of the authenticated user as read.
 *       Only the logged-in user's notifications will be updated.
 *     tags:
 *       - Notification
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All notifications marked as read successfully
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
 *                   example: All notifications marked as read successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     updatedCount:
 *                       type: integer
 *                       example: 5
 *       401:
 *         description: Unauthorized - Invalid or missing access token
 *       500:
 *         description: Internal server error
 */
router.post("/mark-all-read", NotificationController.markAllAsRead);

/**
 * @swagger
 * /notification/mark-read:
 *   post:
 *     summary: Mark notification as read
 *     description: >
 *       Marks a specific notification as read for the authenticated user.
 *       Users can only update their own notifications.
 *     tags:
 *       - Notification
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - notificationId
 *             properties:
 *               notificationId:
 *                 type: string
 *                 format: uuid
 *                 description: Notification ID
 *                 example: "550e8400-e29b-41d4-a716-446655440000"
 *     responses:
 *       200:
 *         description: Notification marked as read successfully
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
 *                   example: Notification marked as read successfully
 *       400:
 *         description: Invalid notification ID or request body
 *       401:
 *         description: Unauthorized - Invalid or missing access token
 *       404:
 *         description: Notification not found
 *       500:
 *         description: Internal server error
 */
router.post("/mark-read", NotificationController.markAsRead);
export default router;
