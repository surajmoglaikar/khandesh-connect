import { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/auth.service";
import logger from "../utils/logger";
import { STATUS_CODE } from "../utils/error-handling";
import { NotificationService } from "../services/notification.service";

export class AuthController {
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.register(req.body);
      if (!result?.user) {
        return res.status(STATUS_CODE.CONFLICT).json({
          success: false,
          message: result?.message,
        });
      }

      return res.status(STATUS_CODE.OK).json(result);
    } catch (error) {
      logger.error(error);
      next(error);
    }
  }

  static async verifyOtp(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.verifyOtp(req.body.email, req.body.otp);

      return res.status(STATUS_CODE.OK).json(result);
    } catch (error) {
      logger.error(error);
      next(error);
    }
  }

  static async resendOtp(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.resendOtp(req.body.email);
      return res.status(STATUS_CODE.OK).json(result);
    } catch (error) {
      logger.error(error);
      next(error);
    }
  }

  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.login(req.body.email, req.body.password);

      if (req.body.device?.token) {
        await NotificationService.registerDevice({
          userId: result?.user.id,
          token: req.body.device.token,
          platform: req.body.device.platform,
          deviceId: req.body.device.deviceId,
        });
      }

      return res.status(STATUS_CODE.OK).json(result);
    } catch (error) {
      logger.error(error);
      next(error);
    }
  }

  static async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.refresh(req.body.refreshToken);

      return res.status(STATUS_CODE.OK).json(result);
    } catch (error) {
      logger.error(error);
      next(error);
    }
  }

  static async logout(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.logout(req.body.refreshToken);
      const { token } = req.body;
      if (token) {
        await NotificationService.unregisterDevice(req.user!.userId, token);
      }
      return res.status(STATUS_CODE.OK).json(result);
    } catch (error) {
      logger.error(error);
      next(error);
    }
  }

  static async profile(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await AuthService.getProfile(req.user!.userId);

      return res.status(STATUS_CODE.OK).json(result);
    } catch (error) {
      logger.error(error);
      next(error);
    }
  }
}
