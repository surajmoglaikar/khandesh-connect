import { Request, Response, NextFunction } from "express";
import { BusinessService } from "../services/business.service";
import { STATUS_CODE } from "../utils/error-handling";
import logger from "../utils/logger";

export class BusinessController {
  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await BusinessService.register(req.user!.userId, req.body);

      return res.status(STATUS_CODE.OK).json(result);
    } catch (error) {
      logger.error(error);
      next(error);
    }
  }

  static async myBusinesses(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await BusinessService.getMyBusinesses(req.user!.userId);

      return res.status(STATUS_CODE.OK).json(result);
    } catch (error) {
      logger.error(error);
      next(error);
    }
  }

  static async getBusiness(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await BusinessService.getBusiness(
        String(req.params.businessId),
        req.user!.userId,
      );

      return res.status(STATUS_CODE.OK).json(result);
    } catch (error) {
      logger.error(error);
      next(error);
    }
  }

  static async pending(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await BusinessService.getPendingBusinesses();

      return res.status(STATUS_CODE.OK).json(result);
    } catch (error) {
      logger.error(error);
      next(error);
    }
  }

  static async approve(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await BusinessService.approve(
        String(req.params.businessId),
        req.user!.userId,
      );

      return res.status(STATUS_CODE.OK).json(result);
    } catch (error) {
      logger.error(error);
      next(error);
    }
  }

  static async reject(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await BusinessService.reject(
        String(req.params.businessId),
      );

      return res.status(STATUS_CODE.OK).json(result);
    } catch (error) {
      logger.error(error);
      next(error);
    }
  }

  static async switchBusiness(req: Request, res: Response) {
    const result = await BusinessService.switchBusiness(
      req.user!.userId,
      String(req.params.businessId),
    );

    return res.status(STATUS_CODE.OK).json(result);
  }
}
