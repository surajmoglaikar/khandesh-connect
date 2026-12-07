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

router.patch("/mark-all-read", NotificationController.markAllAsRead);

export default router;
