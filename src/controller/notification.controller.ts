import { NextFunction, Request, Response } from "express";
import { NotificationService } from "../services/notification.service";
import { STATUS_CODE } from "../utils/error-handling";
import logger from "../utils/logger";

export class NotificationController {
  static async getNotifications(
    req: Request,
    res: Response,
    next: NextFunction,
  ) {
    try {
      const userId = req.user!.userId;
      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
      const skip = (page - 1) * limit;

      const result = await NotificationService.getNotifications(
        userId,
        skip,
        limit,
      );

      return res.status(STATUS_CODE.OK).json(result);
    } catch (error) {
      logger.error(error);
      next(error);
    }
  }

  static async markAllAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await NotificationService.markAllAsRead(req.user!.userId);

      return res.status(STATUS_CODE.OK).json(result);
    } catch (error) {
      logger.error(error);
      next(error);
    }
  }

  static async markAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await NotificationService.markAsRead(req.user!.userId,  String(req.body.notificationId));

      return res.status(STATUS_CODE.OK).json(result);
    } catch (error) {
      logger.error(error);
      next(error);
    }
  }
}
